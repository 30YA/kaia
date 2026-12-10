import { editorialMetadata } from "@/config/editorial-metadata";
import { JournalIndex, journalDescription } from "@/features/journal/index-view";
import { journalPath, parseJournalQuery, type JournalParams } from "@/features/journal/query";
import { getFeaturedArticle } from "@/features/journal/service";

export const instant = false;

type JournalPageProps = { searchParams: Promise<JournalParams> };

export async function generateMetadata({ searchParams }: JournalPageProps) {
  return editorialMetadata({
    title: "مجله کایا | استایل، هنر، طبیعت و طراحی",
    description: journalDescription,
    path: journalPath,
    filtered: Object.keys(await searchParams).length > 0,
    image: getFeaturedArticle()?.cover,
  });
}

export default async function JournalPage({ searchParams }: JournalPageProps) {
  return <JournalIndex query={parseJournalQuery(await searchParams)} />;
}
