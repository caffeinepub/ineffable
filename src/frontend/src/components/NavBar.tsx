import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Heart,
  HeartHandshake,
  Home,
  Image,
  LogOut,
  Menu,
  Settings,
  Smile,
  X,
} from "lucide-react";
import { useState } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetMyDisplayName } from "../hooks/useQueries";

const NAV_ITEMS: {
  id: Page;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "gallery", label: "Gallery", icon: Image },
  { id: "moods", label: "Moods", icon: Smile },
  { id: "missyou", label: "Miss You", icon: HeartHandshake },
  { id: "settings", label: "Settings", icon: Settings },
];

interface NavBarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

export default function NavBar({ activePage, setActivePage }: NavBarProps) {
  const { clear } = useInternetIdentity();
  const { data: displayName } = useGetMyDisplayName();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = displayName ? displayName.slice(0, 2).toUpperCase() : "?";

  const handleNav = (page: Page) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b border-border shadow-xs">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <button
          type="button"
          onClick={() => handleNav("home")}
          className="flex items-center gap-2 shrink-0"
          aria-label="Go to home"
          data-ocid="nav.link"
        >
          <Heart className="w-5 h-5 text-primary" fill="currentColor" />
          <span className="font-script text-2xl text-foreground leading-none">
            Ineffable
          </span>
        </button>

        {/* Desktop nav */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activePage === item.id
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
              data-ocid={`nav.${item.id}.link`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Desktop user pill */}
        <div className="hidden lg:flex items-center gap-2">
          <div className="flex items-center gap-2 bg-muted rounded-pill px-3 py-1.5">
            <Avatar className="w-6 h-6">
              <AvatarFallback className="text-xs bg-secondary text-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium text-foreground max-w-[120px] truncate">
              {displayName || "You"}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={clear}
            className="rounded-pill text-xs gap-1.5"
            data-ocid="nav.logout.button"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </Button>
        </div>

        {/* Mobile hamburger */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open menu"
              data-ocid="nav.mobile_menu.button"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64 p-0">
            <div className="p-6 border-b border-border flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-secondary text-foreground font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">{displayName || "You"}</p>
                <p className="text-xs text-muted-foreground">Private Album</p>
              </div>
            </div>
            <nav className="p-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activePage === item.id
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }`}
                    data-ocid={`nav.mobile.${item.id}.link`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-border">
              <Button
                variant="outline"
                className="w-full gap-2 rounded-pill"
                onClick={() => {
                  clear();
                  setMobileOpen(false);
                }}
                data-ocid="nav.mobile_logout.button"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
