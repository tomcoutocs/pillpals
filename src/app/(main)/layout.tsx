import { AppNav } from "@/components/pillpal/app-nav";

export const runtime = "nodejs";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AppNav />
      <main className="pb-10">{children}</main>
    </>
  );
}
