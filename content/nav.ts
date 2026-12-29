// Public menu, in the order the client set (website overview, section 2). Enquire is the header button.
export type NavLink = { href: string; label: string };
export type NavItem = NavLink | { label: string; items: NavLink[] };

export const nav: NavItem[] = [
  {
    label: "Tutoring",
    items: [
      { href: "/tutoring/early-years", label: "Early Years, ages 2 to 4" },
      { href: "/tutoring/primary", label: "Primary, ages 5 to 11" },
      { href: "/tutoring", label: "All tutoring prices" },
    ],
  },
  {
    label: "Home Education",
    items: [
      { href: "/home-education/explorers", label: "Goldleaf Explorers" },
      { href: "/home-education/curriculum", label: "Goldleaf Curriculum" },
    ],
  },
  { href: "/books", label: "Books" },
  { href: "/free-resources", label: "Free Resources" },
  { href: "/about", label: "About" },
  { href: "/sign-in", label: "Sign in" },
];
