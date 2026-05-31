import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border py-12 mt-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
               <svg width="24" height="17" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.5 19C3.35786 19 0 15.6421 0 11.5C0 7.63229 2.92348 4.45331 6.66986 4.04505C7.94276 1.60226 10.4907 0 13.5 0C17.3756 0 20.6121 2.72361 21.3283 6.36862C24.5186 6.67104 27 9.35246 27 12.6667C27 16.1645 24.1645 19 20.6667 19H7.5Z" fill="url(#paint0_linear_footer)"/>
                <defs>
                  <linearGradient id="paint0_linear_footer" x1="0" y1="9.5" x2="27" y2="9.5" gradientUnits="userSpaceOnUse">
                    <stop stopColor="hsl(270 40% 65%)" />
                    <stop offset="1" stopColor="hsl(348 70% 78%)" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="font-serif font-bold text-xl tracking-tight text-primary">CLOUTR</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-4">
              Curated lifestyle discovery for the modern woman. Find your next favorite thing.
            </p>
          </div>
          
          <div>
            <h4 className="font-serif font-semibold text-foreground mb-4">Categories</h4>
            <ul className="space-y-2">
              <li><Link href="/category/fashion" className="text-sm text-muted-foreground hover:text-primary transition-colors">Fashion</Link></li>
              <li><Link href="/category/beauty" className="text-sm text-muted-foreground hover:text-primary transition-colors">Beauty</Link></li>
              <li><Link href="/category/home" className="text-sm text-muted-foreground hover:text-primary transition-colors">Home Decor</Link></li>
              <li><Link href="/category/accessories" className="text-sm text-muted-foreground hover:text-primary transition-colors">Accessories</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/blog" className="text-sm text-muted-foreground hover:text-primary transition-colors">Blog</Link></li>
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/affiliate" className="text-sm text-muted-foreground hover:text-primary transition-colors">Affiliate Disclosure</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} CLOUTR. All rights reserved. 
          </p>
          <p className="text-xs text-muted-foreground mt-2 max-w-2xl mx-auto">
            CLOUTR is a participant in the Amazon Services LLC Associates Program and other affiliate advertising programs designed to provide a means for sites to earn advertising fees by advertising and linking to affiliated sites.
          </p>
          <Link href="/admin" className="inline-block mt-4 text-[11px] text-muted-foreground/40 hover:text-muted-foreground transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
