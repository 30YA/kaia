import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { editorialMetadata } from "../config/editorial-metadata";
import { siteIndexing } from "../config/site-metadata";
import { getBrandContent } from "../features/brand/service";
import { collectionHref } from "../features/collections/location";
import { getCollectionBySlug, getCollections, getFeaturedCollection, getRelatedCollections } from "../features/collections/service";
import { articleSections, readingTime } from "../features/journal/content";
import { articleHref, journalHref, parseJournalQuery } from "../features/journal/query";
import { getArticleReferences } from "../features/journal/references";
import { getArticleBySlug, getArticleCategories, getArticles, getFeaturedArticle, getRelatedArticles, publishedArticles } from "../features/journal/service";
import { catalogHref } from "../features/products/catalog/query";
import { getCollectionProducts } from "../features/products/catalog/service";
import { getProducts } from "../features/products/service";

test("collections preserve catalog IDs, resolve valid slugs, and exclude the current story from suggestions", () => {
  const featured = getFeaturedCollection();
  assert.equal(featured?.id, "nature");
  assert.equal(getCollectionBySlug("cosmos")?.name, "مجموعه کیهان");
  assert.equal(getCollectionBySlug("space"), undefined);
  assert.equal(getCollectionBySlug("unknown"), undefined);
  assert.deepEqual(getRelatedCollections("art").map(({ id }) => id), ["nature", "cosmos"]);
  assert.equal(collectionHref("cosmos"), "/collections/cosmos");
  assert.equal(catalogHref({ collection: ["cosmos"] }), "/products?collection=cosmos");
});

test("collection selections retain the catalog membership, ordering, and totals", () => {
  for (const { id, lookbook } of getCollections()) {
    const expected = getProducts().filter(({ collectionIds }) => collectionIds.includes(id));
    const { items, total } = getCollectionProducts(id, 4);
    assert.equal(total, expected.length, id);
    assert.deepEqual(items, expected.toSorted((a, b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0, 4));
    for (const entry of lookbook ?? []) {
      if (entry.productId) assert.ok(expected.some((product) => product.id === entry.productId), entry.productId);
    }
  }
});

test("publication status gates public journal content and equal dates have a stable order", () => {
  const article = getFeaturedArticle()!;
  const archived = { ...article, slug: "archived-fixture", status: "archived" as const };
  const draft = { ...article, slug: "draft-fixture", status: "draft" as const };
  const other = { ...article, slug: "a-published-fixture" };
  assert.deepEqual(publishedArticles([article, archived, other, draft]), [other, article]);
  assert.equal(getArticleBySlug(draft.slug), undefined);
  assert.equal(getArticleBySlug(archived.slug), undefined);
  assert.equal(getArticleBySlug("unknown"), undefined);
  assert.equal(getArticleBySlug(article.slug), article);
  assert.equal(getArticles().length, 6);
  assert.deepEqual(getArticles().map(({ publishedAt }) => publishedAt), getArticles().map(({ publishedAt }) => publishedAt).toSorted().reverse());
});

test("journal normalizes Persian search and validates URL query parameters", () => {
  assert.deepEqual(getArticleCategories().map(({ id }) => id), ["style", "design", "outdoors", "collections", "care"]);
  assert.deepEqual(parseJournalQuery({ category: [" STYLE ", "care"], q: ["  رنگ‌های   خنثی  ", " ignored"] }), { category: "style", q: "رنگ‌های خنثی" });
  assert.equal(parseJournalQuery({ category: "__proto__" }).category, undefined);
  assert.equal(parseJournalQuery({ q: "ج".repeat(120), page: "۱۲" }).q.length, 100);
  assert.deepEqual(getArticles({ q: "هودي" }).map(({ slug }) => slug), ["hoodie-layering"]);
  assert.deepEqual(getArticles({ q: "كوهستان" }).map(({ slug }) => slug), ["nature-collection-story"]);
  assert.deepEqual(getArticles({ q: "طراحي خطي" }).map(({ slug }) => slug), ["lasting-simple-design"]);
  assert.equal(getArticles({ q: "لباسهای   چاپ‌دار" }).at(0)?.slug, "printed-clothing-care");
  assert.equal(getArticles({ category: "care", q: "هودی" }).length, 0);
  assert.equal(getArticles({ category: "style", q: "" }).length, 2);
  assert.equal(journalHref({ q: "هودی", category: "style" }, true), "/journal?category=style&q=%D9%87%D9%88%D8%AF%DB%8C#journal-results");
});

test("article section anchors are stable and deduplicated with or without explicit IDs", () => {
  const paragraphs = ["متن نمونه"];
  const article = { sections: [
    { title: "  فرم لباس ", paragraphs },
    { title: "فرم لباس", paragraphs },
    { title: "عنوان ویرایش‌شده", id: "فرم-لباس", paragraphs },
    { title: "  ", paragraphs },
    { title: "!!!", paragraphs },
    { title: "دیگر", id: "فرم-لباس", paragraphs },
  ] };
  const expected = ["section-فرم-لباس-2", "section-فرم-لباس-3", "section-فرم-لباس", "section-heading", "section-فرم-لباس-4"];
  assert.deepEqual(articleSections(article).map(({ anchor }) => anchor), expected);
  assert.deepEqual(articleSections(article).map(({ anchor }) => anchor), expected);
  assert.equal(readingTime({ intro: "", sections: [] }), 1);
  assert.equal(readingTime({ intro: "نیم‌فاصله ".repeat(181), sections: [] }), 2);
});

test("related articles prioritize editorial overlap and resolve only real references", () => {
  const article = getArticleBySlug("minimal-style-guide")!;
  const related = getRelatedArticles(article);
  assert.equal(related.length, 3);
  assert.equal(related[0].slug, "neutral-color-guide");
  assert.ok(related.every(({ id, status }) => id !== article.id && status === "published"));
  assert.equal(new Set(related.map(({ id }) => id)).size, related.length);
  const references = getArticleReferences({ relatedProductIds: ["unknown", "forest", "forest"], relatedCollectionIds: ["nature", "space", "nature"] });
  assert.deepEqual(references.products.map(({ id }) => id), ["forest"]);
  assert.deepEqual(references.collections.map(({ id }) => id), ["nature"]);
  for (const item of getArticles()) {
    const { collections, products } = getArticleReferences(item);
    assert.equal(collections.length, item.relatedCollectionIds?.length ?? 0);
    assert.equal(products.length, item.relatedProductIds?.length ?? 0);
  }
});

test("editorial fixtures use unique keys, Persian image descriptions, and existing local assets", () => {
  const articles = getArticles();
  assert.equal(new Set(articles.map(({ id }) => id)).size, articles.length);
  assert.equal(new Set(articles.map(({ slug }) => slug)).size, articles.length);
  assert.equal(new Set(articles.map(({ cover }) => cover.src)).size, articles.length);
  const brand = getBrandContent();
  const images = [
    brand.hero.image, brand.hero.mobileImage, brand.story.image, brand.process.image, ...brand.craftsmanship.images, brand.invitation.image,
    ...getCollections().flatMap(({ image, hero, story, lookbook }) => [image, hero, story.image, ...(lookbook?.map((entry) => entry.image) ?? [])]),
    ...articles.flatMap(({ cover, sections }) => [cover, ...sections.flatMap(({ figure }) => figure ? [figure.image] : [])]),
  ];
  for (const { src, alt } of images) {
    assert.match(src, /^\/images\//u);
    assert.match(alt, /\p{Script=Arabic}/u);
    assert.ok(existsSync(`public${src}`), src);
  }
});

test("editorial metadata uses resolved content and follows the deployment indexing policy", () => {
  const article = getFeaturedArticle()!;
  const path = articleHref(article.slug);
  const input = { title: article.title, description: article.excerpt, image: article.cover, article: true, path };
  const metadata = editorialMetadata(input);
  assert.equal(metadata.title, article.title);
  assert.equal(metadata.description, article.excerpt);
  assert.ok(metadata.openGraph && "type" in metadata.openGraph);
  assert.equal(metadata.openGraph.type, "article");
  assert.deepEqual(metadata.robots, { index: siteIndexing.index, follow: siteIndexing.index });
  assert.equal(metadata.alternates?.canonical, siteIndexing.url ? path : undefined);
  assert.deepEqual(editorialMetadata({ ...input, filtered: true }).robots, { index: false, follow: siteIndexing.index });
});
