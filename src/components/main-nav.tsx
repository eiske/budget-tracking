"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const LINKS = [
  { href: "/", label: "Dashboard", icon: "M3 11l9-8 9 8v10h-6v-6H9v6H3z" },
  { href: "/transactions", label: "Transactions", icon: "M4 6h16M4 12h16M4 18h10" },
  { href: "/budgets", label: "Budgets", icon: "M12 3a9 9 0 1 0 9 9h-9zM16 3.5A9 9 0 0 1 20.5 8H16z" },
  { href: "/recurring", label: "Recurring", icon: "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5" },
  { href: "/import", label: "Import", icon: "M12 3v12M7 10l5 5 5-5M4 21h16" },
];

/** Header links on wide screens; a fixed bottom bar on phones. */
export function MainNav() {
  // usePathname suspends while prerendering routes with an unknown [id].
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <CurrentNavLinks />
    </Suspense>
  );
}

function CurrentNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  const isCurrent = (href: string) =>
    pathname !== null && (pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)));

  return (
    <div className="contents max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:flex max-md:border-t max-md:border-hairline max-md:bg-background">
      {LINKS.map(({ href, label, icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isCurrent(href) ? "page" : undefined}
          className="hover:underline max-md:flex max-md:min-h-14 max-md:flex-auto max-md:flex-col max-md:items-center max-md:justify-center max-md:gap-1 max-md:text-[0.6875rem] max-md:text-ink-2 max-md:aria-[current=page]:font-semibold max-md:aria-[current=page]:text-(--series-1)"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="md:hidden"
          >
            <path d={icon} />
          </svg>
          {label}
        </Link>
      ))}
    </div>
  );
}
