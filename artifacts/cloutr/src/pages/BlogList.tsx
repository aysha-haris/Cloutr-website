import { ARTICLES } from "@/lib/data";
import ArticleCard from "@/components/cards/ArticleCard";

export default function BlogList() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-6xl">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">The Edit</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Style guides, curated lists, aesthetic inspiration, and everything in between.
        </p>
      </div>

      {/* Featured large post */}
      {ARTICLES.length > 0 && (
        <div className="mb-16 group cursor-pointer">
          <div className="relative rounded-[24px] overflow-hidden aspect-[16/9] md:aspect-[21/9] mb-6 shadow-md">
            <img 
              src={ARTICLES[0].image} 
              alt={ARTICLES[0].title} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-300" />
          </div>
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-accent font-medium uppercase tracking-wider text-sm mb-3 inline-block">Latest Story</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4 group-hover:text-primary transition-colors">
              {ARTICLES[0].title}
            </h2>
            <p className="text-muted-foreground text-lg mb-4">
              {ARTICLES[0].excerpt}
            </p>
            <span className="inline-block text-primary font-medium hover:underline">Read the full story</span>
          </div>
        </div>
      )}

      {/* Grid of remaining posts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
        {ARTICLES.slice(1).map((article, i) => (
          <ArticleCard key={article.slug} article={article} index={i} />
        ))}
      </div>
    </div>
  );
}
