import { useParams, Link } from "wouter";
import { ARTICLES, PRODUCTS } from "@/lib/data";
import ProductCard from "@/components/cards/ProductCard";
import { Button } from "@/components/ui/button";

export default function Article() {
  const { slug } = useParams();
  const article = ARTICLES.find(a => a.slug === slug) || ARTICLES[0];

  return (
    <article className="pb-24">
      {/* Featured Image Header */}
      <div className="relative w-full h-[50vh] md:h-[60vh] bg-muted overflow-hidden">
        <img 
          src={article.image} 
          alt={article.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-4">
          <div className="max-w-3xl pt-10">
            <span className="text-white/80 font-medium uppercase tracking-widest text-xs mb-4 inline-block drop-shadow-sm">Lifestyle & Fashion</span>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-white drop-shadow-md leading-tight">
              {article.title}
            </h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12 flex flex-col md:flex-row gap-12 max-w-6xl">
        {/* Sidebar TOC */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-24">
            <h4 className="font-serif font-semibold text-lg mb-4">In this article</h4>
            <ul className="space-y-3 border-l-2 border-muted pl-4">
              <li><a href="#" className="text-sm text-foreground font-medium hover:text-primary transition-colors">Introduction</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Top Picks for the Season</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">How to Style</a></li>
              <li><a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">Where to Buy</a></li>
            </ul>
            
            <div className="mt-8">
              <Button variant="outline" className="w-full rounded-full border-primary/20 text-primary hover:bg-primary hover:text-white">
                Save to Pinterest
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="max-w-3xl mx-auto w-full prose prose-lg prose-headings:font-serif prose-headings:font-bold prose-a:text-primary prose-a:no-underline hover:prose-a:underline">
          <p className="text-xl text-muted-foreground leading-relaxed mb-8">
            {article.excerpt} Whether you are looking for the perfect everyday pieces or something special for an upcoming event, we have curated the ultimate list of aesthetic finds that you will actually want to use.
          </p>

          <p>
            The transition between seasons is the perfect excuse to refresh your space and your wardrobe. But rather than following fleeting micro-trends, we're focusing on elevated basics—pieces that feel simultaneously timely and timeless. Think soft pastel tones, high-quality textures, and functional items that don't sacrifice aesthetics.
          </p>

          <h2>Our Top Recommendations</h2>
          <p>
            After hours of scrolling, testing, and reviewing, we've narrowed down our favorite picks. These items strike the perfect balance between style, quality, and affordability.
          </p>

          {/* Product Recommendation Box */}
          <div className="not-prose my-12 p-8 bg-primary/5 rounded-[24px] border border-primary/10">
            <h3 className="text-2xl font-serif font-bold text-center mb-6">Featured in this post</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {PRODUCTS.slice(0, 3).map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>

          <h2>Why We Love Them</h2>
          <p>
            When selecting items for this edit, we looked for high ratings, beautiful packaging, and genuine utility. The minimalist aesthetic isn't just about looking clean; it's about surrounding yourself with items that bring a sense of calm and joy to your daily routines. 
          </p>
          <p>
            From the soft glow of a ribbed soy candle to the perfect draping of a cloud-knit lounge set, every item on this list was chosen to elevate your everyday experience.
          </p>
        </div>
      </div>

      {/* Related Posts */}
      <div className="container mx-auto px-4 mt-24 max-w-6xl">
        <h3 className="text-3xl font-serif font-bold mb-8 border-b border-border pb-4">Read Next</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {ARTICLES.filter(a => a.slug !== article.slug).slice(0,3).map(a => (
            <Link key={a.slug} href={`/blog/${a.slug}`} className="group block">
              <div className="rounded-[16px] overflow-hidden aspect-[16/10] mb-4">
                <img src={a.image} alt={a.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <h4 className="font-serif font-semibold text-lg group-hover:text-primary transition-colors">{a.title}</h4>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
