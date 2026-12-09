export type NavItem = {
  href: "/" | "/recettes" | "/courses" | "/profil";
  label: string;
  icon: string;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Planning", icon: "📅" },
  { href: "/recettes", label: "Recettes", icon: "📖" },
  { href: "/courses", label: "Courses", icon: "🛒" },
  { href: "/profil", label: "Profil", icon: "👤" },
];
