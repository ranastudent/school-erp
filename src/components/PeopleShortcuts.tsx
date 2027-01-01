import Link from "next/link";
import type { Messages } from "@/lib/i18n";

/** Quick links into student/teacher management for the admin and headmaster home pages. */
export function PeopleShortcuts({ t }: { t: Messages }) {
  const tabs = t.people.tabs;
  const links = [
    { href: "/dashboard/people/add", icon: "🎓", label: tabs.add },
    { href: "/dashboard/people/import", icon: "📄", label: tabs.import },
    { href: "/dashboard/people/teachers", icon: "📚", label: tabs.teachers },
    { href: "/dashboard/people", icon: "📋", label: tabs.students },
  ];
  return (
    <nav aria-label={t.people.nav} className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="flex items-center gap-3 rounded-xl border bg-surface p-4 text-sm font-medium text-ink shadow-sm transition hover:-translate-y-0.5 hover:border-accent">
          <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-lg">{l.icon}</span>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
