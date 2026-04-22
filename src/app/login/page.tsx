import { AuthForm } from "@/components/pillpal/auth-form";
import { safeAppPath } from "@/lib/safe-redirect";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const nextPath = safeAppPath(sp.next);

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-8 space-y-3 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-b from-primary to-primary/70 text-lg font-black text-primary-foreground shadow-[0_22px_70px_-34px_rgba(120,90,20,0.65)]">
          PP
        </div>
        <h1 className="text-3xl font-bold tracking-[-0.02em] text-foreground">
          Welcome to PillPal
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sign in with Supabase Auth — your meds and pet sync to your account.
        </p>
      </div>
      <AuthForm nextPath={nextPath} error={sp.error} />
    </div>
  );
}
