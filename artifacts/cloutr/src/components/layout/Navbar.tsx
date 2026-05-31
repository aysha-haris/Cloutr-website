import { Link } from "wouter";
import { Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="w-5 h-5 text-foreground" />
          </Button>
          <Link href="/" className="flex items-center gap-2">
            {/* Soft cloud SVG icon */}
            <svg width="28" height="20" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.5 19C3.35786 19 0 15.6421 0 11.5C0 7.63229 2.92348 4.45331 6.66986 4.04505C7.94276 1.60226 10.4907 0 13.5 0C17.3756 0 20.6121 2.72361 21.3283 6.36862C24.5186 6.67104 27 9.35246 27 12.6667C27 16.1645 24.1645 19 20.6667 19H7.5Z" fill="url(#paint0_linear)"/>
              <defs>
                <linearGradient id="paint0_linear" x1="0" y1="9.5" x2="27" y2="9.5" gradientUnits="userSpaceOnUse">
                  <stop stopColor="hsl(270 40% 65%)" />
                  <stop offset="1" stopColor="hsl(348 70% 78%)" />
                </linearGradient>
              </defs>
            </svg>
            <span className="font-serif font-bold text-2xl tracking-tight text-primary">CLOUTR</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/category/trending" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Trending</Link>
          <Link href="/category/fashion" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Fashion</Link>
          <Link href="/category/beauty" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Beauty</Link>
          <Link href="/category/home" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Home</Link>
          <Link href="/blog" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Blog</Link>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-foreground hover:text-primary hover:bg-primary/10">
            <Search className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
