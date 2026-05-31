import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CategoryCard from "@/components/cards/CategoryCard";
import ProductCard from "@/components/cards/ProductCard";
import CollectionCard from "@/components/cards/CollectionCard";
import ArticleCard from "@/components/cards/ArticleCard";
import { CATEGORIES, PRODUCTS, COLLECTIONS, ARTICLES } from "@/lib/data";

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden bg-hero-gradient">
        {/* Decorative clouds */}
        <div className="absolute top-10 left-10 opacity-20 pointer-events-none">
          <svg width="200" height="150" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.5 19C3.35786 19 0 15.6421 0 11.5C0 7.63229 2.92348 4.45331 6.66986 4.04505C7.94276 1.60226 10.4907 0 13.5 0C17.3756 0 20.6121 2.72361 21.3283 6.36862C24.5186 6.67104 27 9.35246 27 12.6667C27 16.1645 24.1645 19 20.6667 19H7.5Z" fill="white"/>
          </svg>
        </div>
        <div className="absolute bottom-10 right-10 opacity-30 pointer-events-none transform scale-150 rotate-12">
          <svg width="200" height="150" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.5 19C3.35786 19 0 15.6421 0 11.5C0 7.63229 2.92348 4.45331 6.66986 4.04505C7.94276 1.60226 10.4907 0 13.5 0C17.3756 0 20.6121 2.72361 21.3283 6.36862C24.5186 6.67104 27 9.35246 27 12.6667C27 16.1645 24.1645 19 20.6667 19H7.5Z" fill="white"/>
          </svg>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="inline-block py-1 px-3 rounded-full bg-white/60 text-primary font-medium text-sm mb-6 shadow-sm border border-white/80">
              Curated Lifestyle Discovery
            </span>
            <h1 className="text-5xl md:text-7xl font-bold font-serif mb-6 leading-[1.1] text-foreground">
              Discover Trending Finds You'll <span className="gradient-text">Actually Love</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-light">
              Curated fashion, accessories, beauty, and lifestyle picks for modern women. Your daily dose of aesthetic inspiration.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="w-full sm:w-auto rounded-full px-8 bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/20 transition-all text-base h-14">
                Explore Trending Finds
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full px-8 bg-white/50 hover:bg-white/80 border-white/60 text-foreground transition-all text-base h-14">
                Browse Categories
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Categories - Bento Grid (desktop) / Horizontal Carousel (mobile) */}
      <section className="py-10 md:py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-center mb-12">Shop by Category</h2>

          {/* Mobile: horizontal snap carousel */}
          <div className="flex md:hidden gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 scrollbar-hide">
            {CATEGORIES.map((cat, i) => (
              <div key={cat.id} className="snap-center shrink-0 w-[72vw] h-[260px]">
                <CategoryCard category={cat} index={i} className="h-full" />
              </div>
            ))}
          </div>

          {/* Desktop: bento grid */}
          <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto auto-rows-[240px]">
            {CATEGORIES.map((cat, i) => {
              let className = "";
              if (i === 0) className = "md:col-span-2 md:row-span-2";
              else if (i === 1 || i === 2) className = "md:col-span-1 md:row-span-1";
              else if (i === 3) className = "md:col-span-2 md:row-span-1 lg:col-span-2 lg:row-span-1";
              else className = "md:col-span-1 md:row-span-1";
              return (
                <CategoryCard key={cat.id} category={cat} index={i} className={`h-full ${className}`} />
              );
            })}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-10 md:py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-2">Trending This Week</h2>
              <p className="text-muted-foreground">The most loved items right now.</p>
            </div>
            <Link href="/category/trending" className="hidden md:inline-flex text-sm font-medium text-primary hover:underline">
              View All
            </Link>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6">
            {PRODUCTS.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
          <div className="mt-8 text-center md:hidden">
            <Button variant="outline" className="rounded-full w-full">View All Trending</Button>
          </div>
        </div>
      </section>

      {/* Curated Collections */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-center mb-16">Curated For You</h2>
          
          <div className="flex flex-wrap md:flex-nowrap gap-6 justify-center max-w-7xl mx-auto overflow-hidden">
            {COLLECTIONS.slice(0, 3).map((collection, i) => (
              <div key={collection.id} className="w-full md:w-1/3">
                <CollectionCard collection={collection} index={i} />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap md:flex-nowrap gap-6 justify-center mt-6 max-w-5xl mx-auto">
             {COLLECTIONS.slice(3, 5).map((collection, i) => (
              <div key={collection.id} className="w-full md:w-1/2">
                <CollectionCard collection={collection} index={i + 3} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Articles */}
      <section className="py-20 bg-muted/20 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-2">The Edit</h2>
              <p className="text-muted-foreground">Style guides, tips, and aesthetic inspiration.</p>
            </div>
            <Link href="/blog" className="hidden md:inline-flex text-sm font-medium text-primary hover:underline">
              Read Blog
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {ARTICLES.map((article, i) => (
              <ArticleCard key={article.slug} article={article} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 bg-primary/5">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-card p-10 md:p-16 rounded-[32px] shadow-xl border border-primary/10 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent" />
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">Get Weekly Trending Finds</h2>
            <p className="text-muted-foreground mb-8 text-lg">
              Join thousands of readers discovering new fashion, beauty, and lifestyle favorites every week.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <Input 
                type="email" 
                placeholder="Enter your email" 
                className="h-12 rounded-full px-6 bg-muted/50 border-transparent focus-visible:border-primary"
              />
              <Button type="submit" className="h-12 rounded-full px-8 bg-primary hover:bg-primary/90">
                Subscribe
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
