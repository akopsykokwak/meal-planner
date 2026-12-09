import { NAV_ITEMS } from "./nav-items";
import { NavLink } from "./NavLink";

export function BottomNav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-border-subtle bg-card lg:hidden"
    >
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.href} item={item} variant="bottom" />
      ))}
    </nav>
  );
}
