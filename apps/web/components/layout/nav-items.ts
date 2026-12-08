export type NavItem = {
  href: "/" | "/recettes" | "/courses";
  label: string;
  icon: string;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Planning", icon: "📅" },
  { href: "/recettes", label: "Recettes", icon: "📖" },
  { href: "/courses", label: "Courses", icon: "🛒" },
];
