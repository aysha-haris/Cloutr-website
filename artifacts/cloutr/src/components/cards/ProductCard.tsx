import { motion, AnimatePresence } from "framer-motion";
import { Star, Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useBoard } from "@/lib/BoardContext";
import { useToast } from "@/hooks/use-toast";
import { useGetAffiliateLinks, getGetAffiliateLinksQueryKey } from "@workspace/api-client-react";

interface ProductCardProps {
  product: {
    id: number;
    title: string;
    price: number;
    rating: number;
    image: string;
    category?: string;
  };
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { isSaved, saveItem, removeItem } = useBoard();
  const { toast } = useToast();
  const saved = isSaved(`product-${product.id}`);

  const { data: links = [] } = useGetAffiliateLinks({
    query: { queryKey: getGetAffiliateLinksQueryKey(), staleTime: 60_000 },
  });

  const link = links.find((l) => l.productId === product.id);
  const affiliateUrl = link?.url || "";
  const displayPrice = link?.price != null ? link.price : product.price;

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const id = `product-${product.id}`;
    if (saved) {
      removeItem(id);
      toast({ description: "Removed from your board." });
    } else {
      saveItem({
        id,
        type: "product",
        title: product.title,
        image: product.image,
        price: displayPrice,
        rating: product.rating,
      });
      toast({ description: "Saved to your board!" });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      data-testid={`card-product-${product.id}`}
    >
      <Card className="overflow-hidden border-none shadow-sm hover:shadow-lg transition-all duration-300 rounded-[20px] bg-card h-full flex flex-col group cursor-pointer">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <button
            onClick={handleSave}
            data-testid={`button-save-product-${product.id}`}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-300 shadow-md
              ${saved
                ? "bg-primary text-white opacity-100 scale-100"
                : "bg-white/80 text-primary opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100"
              }`}
            aria-label={saved ? "Remove from board" : "Save to board"}
          >
            <AnimatePresence mode="wait" initial={false}>
              {saved ? (
                <motion.span key="saved" initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}>
                  <BookmarkCheck className="w-4 h-4" />
                </motion.span>
              ) : (
                <motion.span key="unsaved" initial={{ scale: 0.5 }} animate={{ scale: 1 }} exit={{ scale: 0.5 }}>
                  <Bookmark className="w-4 h-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {affiliateUrl && (
            <span className="absolute top-3 left-3 text-[9px] font-bold uppercase tracking-wider bg-emerald-500 text-white px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Linked
            </span>
          )}
        </div>

        <CardContent className="p-4 flex flex-col flex-grow">
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3 h-3 fill-accent text-accent" />
            <span className="text-xs font-medium text-muted-foreground">{product.rating}</span>
          </div>
          <h3 className="font-medium text-foreground text-sm leading-tight mb-3 line-clamp-2 flex-grow">
            {product.title}
          </h3>
          <div className="mt-auto pt-3 flex flex-col gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-foreground text-sm">${displayPrice.toFixed(2)}</span>
              {link?.price != null && (
                <span className="text-xs text-muted-foreground line-through">${product.price.toFixed(2)}</span>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full rounded-full text-xs border-primary/20 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                window.open(affiliateUrl || "#", "_blank");
              }}
              data-testid={`button-amazon-${product.id}`}
            >
              View on Amazon
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
