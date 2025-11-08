import { redirect } from "next/navigation";
import { FileText, Home, Settings2, Upload, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { NavLink } from "@/components/nav-link";
import { SignOutButton } from "@/components/sign-out-button";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/suppliers", label: "Suppliers", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-muted/20">
      <aside className="hidden w-64 flex-col border-r border-border bg-card/60 p-6 lg:flex">
        <div className="mb-8 flex items-center gap-2 text-sm font-semibold text-foreground">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FileText className="size-4" />
          </span>
          <div>
            <p>Staxxer Invoices</p>
            <p className="text-xs text-muted-foreground">Prototype</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <NavLink key={href} href={href}>
              <Icon className="mr-2 size-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-2 text-sm text-muted-foreground">
          <div className="flex flex-col">
            <span className="font-medium text-foreground">
              {session.user?.name ?? session.user?.email ?? "Accountant"}
            </span>
            <span>{session.user?.email}</span>
          </div>
          <SignOutButton />
        </div>
      </aside>

      <main className="flex-1">
        <div className="flex items-center justify-between border-b border-border bg-card/40 px-4 py-3 lg:hidden">
          <span className="text-sm font-semibold text-foreground">Staxxer Invoices</span>
          <SignOutButton />
        </div>
        <div className="px-4 py-6 sm:px-6 lg:px-10">{children}</div>
      </main>
    </div>
  );
}


