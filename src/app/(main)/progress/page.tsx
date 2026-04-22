import { ProgressShell } from "@/components/pillpal/progress-shell";
import { loadProgressPageData, requireUserId } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const userId = await requireUserId();
  const data = await loadProgressPageData(userId);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <ProgressShell data={data} />
    </div>
  );
}
