import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Sidebar } from "@/components/admin/sidebar";
import { MobileNav } from "@/components/admin/mobile-nav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar
        userName={session.name}
        userEmail={session.email}
        role={session.role}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <MobileNav
          userName={session.name}
          userEmail={session.email}
          role={session.role}
        />
        <main className="flex-1 px-6 sm:px-10 py-10">{children}</main>
      </div>
    </div>
  );
}
