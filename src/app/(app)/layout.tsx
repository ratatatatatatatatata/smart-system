import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { navForRole, ROLE_LABELS } from "@/lib/rbac";
import { AppShell } from "@/components/layout/app-shell";
import { logoutAction } from "@/app/login/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const nav = navForRole(session.role);
  return (
    <AppShell nav={nav} user={{ name: session.name, email: session.email }} roleLabel={ROLE_LABELS[session.role]} logout={logoutAction}>
      {children}
    </AppShell>
  );
}
