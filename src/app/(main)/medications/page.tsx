import { MedicationsManager } from "@/components/pillpal/medications-manager";
import { mapMedication } from "@/lib/db-mappers";
import { parseSchedule } from "@/lib/schedule";
import { requireUserId } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function MedicationsPage() {
  const userId = await requireUserId();
  const supabase = await createClient();
  const { data: medRows, error } = await supabase
    .from("Medication")
    .select("*")
    .eq("userId", userId)
    .order("createdAt", { ascending: true });
  if (error) throw error;

  const meds = (medRows ?? []).map(mapMedication);

  const initial = meds.map((m) => {
    const s = parseSchedule(m.schedule);
    return {
      id: m.id,
      name: m.name,
      dosage: m.dosage,
      timeOfDay: s.timeOfDay,
      daysOfWeek: s.daysOfWeek,
    };
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Medication studio
        </p>
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-foreground">
          Keep your schedule squishy-simple.
        </h1>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Add doses, pick days, set a time — we&apos;ll line up trackers and pet
          rewards automatically.
        </p>
      </div>
      <MedicationsManager
        key={initial.map((m) => m.id).join("|")}
        initial={initial}
      />
    </div>
  );
}
