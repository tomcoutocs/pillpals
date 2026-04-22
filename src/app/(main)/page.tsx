import { HomeShell } from "@/components/pillpal/home-shell";
import { loadHomePageData, requireUserId } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const userId = await requireUserId();
  const data = await loadHomePageData(userId);
  return <HomeShell data={data} />;
}
