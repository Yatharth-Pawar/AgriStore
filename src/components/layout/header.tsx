import { Link, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { ShoppingCart, Menu, User as UserIcon, LayoutDashboard, Truck, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { LanguageSwitcher } from "./language-switcher";

export function Header() {
  const { t } = useTranslation();
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const navLink = (to: string, label: string) => (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors hover:text-primary ${
        pathname === to ? "text-primary" : "text-foreground/80"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-xl bg-[image:var(--gradient-leaf)] text-primary-foreground shadow-[var(--shadow-card)]">
              <span className="font-display text-lg font-bold">A</span>
            </div>
            <span className="font-display text-xl font-semibold tracking-tight">{t("brand")}</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            {navLink("/shop", t("nav.shop"))}
            {user && navLink("/orders", t("nav.orders"))}
            {user?.role === "ADMIN" && navLink("/admin", t("nav.admin"))}
            {user?.role === "DELIVERY" && navLink("/delivery", t("nav.delivery"))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />

          <Link to="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="size-5" />
              {count > 0 && (
                <Badge className="absolute -right-1 -top-1 h-5 min-w-5 rounded-full px-1 text-[10px]">
                  {count}
                </Badge>
              )}
            </Button>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Account">
                <UserIcon className="size-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {user ? (
                <>
                  <DropdownMenuLabel>
                    <div className="text-sm font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.role}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/orders">{t("nav.orders")}</Link>
                  </DropdownMenuItem>
                  {user.role === "ADMIN" && (
                    <DropdownMenuItem asChild>
                      <Link to="/admin"><LayoutDashboard className="mr-2 size-4" /> {t("nav.admin")}</Link>
                    </DropdownMenuItem>
                  )}
                  {user.role === "DELIVERY" && (
                    <DropdownMenuItem asChild>
                      <Link to="/delivery"><Truck className="mr-2 size-4" /> {t("nav.delivery")}</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout()}><LogOut className="mr-2 size-4" /> Log out</DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuLabel>Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/login">Sign in</Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden"><Menu className="size-5" /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <nav className="mt-8 flex flex-col gap-4">
                <Link to="/shop">{t("nav.shop")}</Link>
                {user && <Link to="/orders">{t("nav.orders")}</Link>}
                {user?.role === "ADMIN" && <Link to="/admin">{t("nav.admin")}</Link>}
                {user?.role === "DELIVERY" && <Link to="/delivery">{t("nav.delivery")}</Link>}
                {!user && <Link to="/login">Sign in</Link>}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
