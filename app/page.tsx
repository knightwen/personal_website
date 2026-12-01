import Portfolio from "./Portfolio";

export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  return <Portfolio initialLocale={(await searchParams).lang === "en" ? "en" : "zh"} />;
}
