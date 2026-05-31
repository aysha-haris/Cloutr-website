import { useParams } from "wouter";
import { CATEGORIES, PRODUCTS } from "@/lib/data";
import ProductCard from "@/components/cards/ProductCard";
import { Button } from "@/components/ui/button";

export default function Category() {
  const { slug } = useParams();
  
  const categoryInfo = CATEGORIES.find(c => c.id === slug) || { 
    name: slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : 'Category', 
    description: 'Explore our curated finds.',
    image: '/images/cat-fashion.png'
  };

  // Filter products by category, or show all if "trending"
  const categoryProducts = slug === 'trending' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === slug);

  // If no products match, just show some mock ones for presentation
  const displayProducts = categoryProducts.length > 0 ? categoryProducts : PRODUCTS.slice(0, 4);

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      {/* Category Header */}
      <div className="relative rounded-[32px] overflow-hidden bg-muted mb-12 h-[30vh] md:h-[40vh] flex items-center justify-center text-center">
        <img 
          src={categoryInfo.image} 
          alt={categoryInfo.name}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 p-6">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-white drop-shadow-md mb-4">
            {categoryInfo.name}
          </h1>
          <p className="text-white/90 text-lg md:text-xl font-medium drop-shadow-sm max-w-lg mx-auto">
            {categoryInfo.description}
          </p>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 pb-4 border-b border-border gap-4">
        <div className="text-sm text-muted-foreground font-medium">
          Showing {displayProducts.length} items
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-full">Price: Low to High</Button>
          <Button variant="outline" size="sm" className="rounded-full">Highest Rated</Button>
          <Button variant="outline" size="sm" className="rounded-full bg-primary/5 border-primary/20 text-primary">Newest</Button>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
        {displayProducts.map((product, i) => (
          <ProductCard key={`${product.id}-${i}`} product={product} index={i} />
        ))}
        {/* Repeat some products to fill out the grid for the visual presentation */}
        {displayProducts.map((product, i) => (
           <ProductCard key={`${product.id}-copy-${i}`} product={product} index={i + displayProducts.length} />
        ))}
      </div>
      
      {/* Load More */}
      <div className="mt-16 text-center">
        <Button variant="outline" size="lg" className="rounded-full px-12 border-primary/20 text-primary hover:bg-primary/5">
          Load More Finds
        </Button>
      </div>
    </div>
  );
}
