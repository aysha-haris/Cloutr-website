import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, Menu, Bookmark, X, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBoard } from "@/lib/BoardContext";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/category/trending", label: "Trending" },
  { href: "/category/fashion", label: "Fashion" },
  { href: "/category/beauty", label: "Beauty" },
  { href: "/category/home", label: "Home" },
  { href: "/blog", label: "Blog" },
];

const MOBILE_NAV_LINKS = [
  { href: "/", label: "Dashboard" },
  ...NAV_LINKS,
];

export default function Navbar() {
  const { count } = useBoard();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>

            <Link href="/" className="flex items-center gap-2" data-testid="link-logo">
              <svg width="28" height="20" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.5 19C3.35786 19 0 15.6421 0 11.5C0 7.63229 2.92348 4.45331 6.66986 4.04505C7.94276 1.60226 10.4907 0 13.5 0C17.3756 0 20.6121 2.72361 21.3283 6.36862C24.5186 6.67104 27 9.35246 27 12.6667C27 16.1645 24.1645 19 20.6667 19H7.5Z" fill="url(#paint0_linear_nav)"/>
                <defs>
                  <linearGradient id="paint0_linear_nav" x1="0" y1="9.5" x2="27" y2="9.5" gradientUnits="userSpaceOnUse">
                    <stop stopColor="hsl(270 40% 65%)" />
                    <stop offset="1" stopColor="hsl(348 70% 78%)" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="font-serif font-bold text-2xl tracking-tight text-primary">CLOUTR</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  location === link.href || location.startsWith(link.href + "/")
                    ? "text-primary"
                    : "text-foreground hover:text-primary"
                }`}
                data-testid={`link-nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="text-foreground hover:text-primary hover:bg-primary/10"
              data-testid="button-search"
            >
              <Search className="w-5 h-5" />
            </Button>

            <Link href="/shop" data-testid="link-nav-shopbag">
              <Button
                variant="ghost"
                size="icon"
                className="text-foreground hover:text-primary hover:bg-primary/10 hidden md:inline-flex"
              >
                <ShoppingBag className="w-5 h-5" />
              </Button>
            </Link>

            <Link href="/board" data-testid="link-nav-board">
              <Button
                variant="ghost"
                size="icon"
                className="relative text-foreground hover:text-primary hover:bg-primary/10"
              >
                <Bookmark className="w-5 h-5" />
                <AnimatePresence>
                  {count > 0 && (
                    <motion.span
                      key="badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center px-1"
                      data-testid="text-board-badge"
                    >
                      {count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden sticky top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-1">
              {MOBILE_NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    location === link.href
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted hover:text-primary"
                  }`}
                  data-testid={`link-mobile-${link.label.toLowerCase()}`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/board"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-foreground hover:bg-muted hover:text-primary flex items-center gap-2"
                data-testid="link-mobile-board"
              >
                <Bookmark className="w-4 h-4" />
                My Board
                {count > 0 && (
                  <span className="ml-auto bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {count}
                  </span>
                )}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
