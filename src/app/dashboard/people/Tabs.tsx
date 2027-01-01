"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/components/prefs/I18nProvider";

export function PeopleTabs() {
  const tabs = useT().people.tabs;
  const path = usePathname();
  const items = [
    { href: "/dashboard/people", label: tabs.students, on: path === "/dashboard/people" || path.startsWith("/dashboard/people/students") },
    { href: "/dashboard/people/add", label: tabs.add },
    { href: "/dashboard/people/import", label: tabs.import },
    { href: "/dashboard/people/teachers", label: tabs.teachers },
    { href: "/dashboard/people/promote", label: tabs.promote },
  ];
  return (
    <nav aria-label={tabs.students} className="mb-6 flex flex-wrap gap-1 border-b">
      {items.map((i) => {
        const on = i.on ?? path === i.href;
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={on ? "page" : undefined}
            className={`-mb-px rounded-t-md border-b-2 px-3 py-2 text-sm ${on ? "border-accent font-semibold text-link" : "border-transparent text-muted hover:text-ink"}`}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
