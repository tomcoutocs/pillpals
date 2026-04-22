"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function AuthForm({
  nextPath,
  error,
}: {
  nextPath: string;
  error?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, start] = useTransition();

  return (
    <div className="space-y-6 rounded-[2rem] bg-card/85 p-6 shadow-[0_30px_120px_-60px_rgba(24,20,10,0.55)] backdrop-blur-xl">
      {error === "config" ? (
        <p className="rounded-2xl bg-amber-500/10 px-3 py-2 text-center text-sm text-amber-900 dark:text-amber-100">
          Add{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          and{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          to your env, then restart the dev server.
        </p>
      ) : null}
      {error === "auth" ? (
        <p className="rounded-2xl bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
          Something went wrong signing you in. Try again.
        </p>
      ) : null}

      <div className="flex rounded-full bg-muted/50 p-1">
        <button
          type="button"
          className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
            mode === "signin"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground"
          }`}
          onClick={() => setMode("signin")}
        >
          Sign in
        </button>
        <button
          type="button"
          className={`flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
            mode === "signup"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground"
          }`}
          onClick={() => setMode("signup")}
        >
          Sign up
        </button>
      </div>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const supabase = createClient();
            if (mode === "signin") {
              const { error: err } = await supabase.auth.signInWithPassword({
                email,
                password,
              });
              if (err) {
                toast.error(err.message);
                return;
              }
              router.push(nextPath);
              router.refresh();
              return;
            }

            const redirectUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
            const { error: err } = await supabase.auth.signUp({
              email,
              password,
              options: { emailRedirectTo: redirectUrl },
            });
            if (err) {
              toast.error(err.message);
              return;
            }
            toast.success(
              "Check your email to confirm your account (if confirmation is enabled in Supabase).",
            );
          });
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-2xl border-none bg-muted/60"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete={
              mode === "signin" ? "current-password" : "new-password"
            }
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-2xl border-none bg-muted/60"
            required
            minLength={6}
          />
        </div>
        <Button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-full bg-gradient-to-b from-primary to-primary/75 text-base font-semibold shadow-[0_18px_60px_-40px_rgba(120,90,20,0.65)]"
        >
          {pending
            ? "Working…"
            : mode === "signin"
              ? "Continue"
              : "Create account"}
        </Button>
      </form>
    </div>
  );
}
