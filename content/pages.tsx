import type { ReactNode } from "react";

/** The guide's pages, in reading order. The header, phone tab bar and next/back links all come from here. */
export type GuidePage = { href: string; label: string; short: string; icon: ReactNode };

export const PAGES: GuidePage[] = [
  { href: "/basics", label: "DUST Basics", short: "Basics", icon: <path d="m12 3 1.9 7.1L21 12l-7.1 1.9L12 21l-1.9-7.1L3 12l7.1-1.9z" /> },
  { href: "/claim", label: "Claiming", short: "Claim", icon: <path d="M12 4v11m-4-4 4 4 4-4M5 20h14" /> },
  { href: "/lock", label: "Locking", short: "Lock", icon: <path d="M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z" /> },
  { href: "/uses", label: "Uses", short: "Uses", icon: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /> },
  { href: "/leave", label: "Leaving Early", short: "Leave", icon: <path d="M14 4H5v16h9M10 12h11m-4-4 4 4-4 4" /> },
  { href: "/good-to-know", label: "Good to Know", short: "Tips", icon: <path d="M12 11v6m0-10v.5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" /> },
];
