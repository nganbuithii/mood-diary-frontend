import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { YearInPagesView } from "@/components/year/year-in-pages-view";

function parseYear(value: string) {
  return /^\d{4}$/.test(value) ? Number(value) : null;
}

export async function generateMetadata({ params }: PageProps<"/year/[year]">): Promise<Metadata> {
  const { year } = await params;
  return { title: `${year} in pages` };
}

export default async function YearPage({ params }: PageProps<"/year/[year]">) {
  const year = parseYear((await params).year);
  if (year === null || year < 2000) notFound();
  return <YearInPagesView year={year} />;
}
