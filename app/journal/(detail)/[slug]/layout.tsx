import { ArticleView } from "@/features/journal/article-view";
import { loadArticle } from "./content";

export const ensureStatic = "navigation";

// Keep the prerendered content outside the page loading boundary.
export default async function ArticleLayout({ params, children }: LayoutProps<"/journal/[slug]">) {
  const article = loadArticle((await params).slug);
  return <><ArticleView article={article} />{children}</>;
}
