import { useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { CarFront, CircleCheck, Map as MapIcon, Settings } from "lucide-react";
import Logo from "./Logo";
import { usePreferences } from "../hooks/usePreferences";
import { cn } from "./ui";


export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { s } = usePreferences();
  const navItems = [
    { to: "/map", label: s.nav.map, icon: MapIcon },
    { to: "/car", label: s.nav.car, icon: CarFront },
    { to: "/settings", label: s.nav.settings, icon: Settings },
  ];
  const toast = (location.state as { toast?: string } | null)?.toast;

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => navigate(location.pathname, { replace: true, state: null }), 3200);
    return () => clearTimeout(timer);
  }, [toast, location.pathname, navigate]);

  return (
    <div className="min-h-dvh md:flex">
      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 top-4 z-[1100] mx-auto flex max-w-sm items-center gap-2 rounded-2xl bg-forest-900 px-4 py-3 text-sm font-semibold text-ivory-50 shadow-xl"
        >
          <CircleCheck className="size-4 shrink-0 text-forest-300" />
          {toast}
        </div>
      )}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e border-ivory-200 bg-ivory-50 p-6 md:flex">
        <Logo className="mb-10" />
        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition",
                  isActive ? "bg-mint-100 text-forest-700" : "text-charcoal-500 hover:bg-ivory-100",
                )
              }
            >
              <Icon className="size-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto text-xs text-charcoal-300">{s.nav.privacy}</p>
      </aside>

      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-[1000] border-t border-ivory-200 bg-ivory-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="mx-auto grid h-20 max-w-md grid-cols-3 gap-2 px-4 py-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold transition",
                  isActive ? "bg-mint-100 text-forest-700" : "text-charcoal-500",
                )
              }
            >
              <Icon className="size-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
