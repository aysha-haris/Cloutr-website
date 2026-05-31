import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, X, ShoppingBag, Star } from "lucide-react";
import { Link } from "wouter";
import { useBoard } from "@/lib/BoardContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Board() {
  const { items, removeItem } = useBoard();
  const { toast } = useToast();

  const handleRemove = (id: string, title: string) => {
    removeItem(id);
    toast({ description: `"${title}" removed from board.` });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-[hsl(270,40%,97%)] via-[hsl(340,60%,97%)] to-[hsl(20,80%,97%)] py-16 px-4">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-primary/70 mb-4 px-4 py-1.5 rounded-full bg-primary/8 border border-primary/15">
              <Bookmark className="w-3.5 h-3.5" />
              My Board
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
              Your Saved Finds
            </h1>
            <p className="text-muted-foreground text-lg max-w-lg mx-auto">
              Everything you've saved — your personal curated collection.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24 max-w-sm mx-auto"
          >
            <div className="w-20 h-20 rounded-full bg-primary/8 flex items-center justify-center mx-auto mb-6">
              <Bookmark className="w-8 h-8 text-primary/50" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Your board is empty</h2>
            <p className="text-sm text-muted-foreground mb-8">
              Start saving products and collections as you browse — they'll all appear here.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/shop">
                <Button className="rounded-full bg-primary hover:bg-primary/90 text-white gap-2" data-testid="button-go-shop">
                  <ShoppingBag className="w-4 h-4" />
                  Browse the Shop
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="rounded-full border-primary/20 text-primary" data-testid="button-go-home">
                  Explore Homepage
                </Button>
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-sm text-muted-foreground" data-testid="text-board-count">
                {items.length} {items.length === 1 ? "item" : "items"} saved
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              <AnimatePresence>
                {items.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className="group relative rounded-[20px] overflow-hidden bg-card shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
                    data-testid={`card-board-item-${item.id}`}
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      {item.type === "collection" && (
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      )}

                      <button
                        onClick={() => handleRemove(item.id, item.title)}
                        data-testid={`button-remove-${item.id}`}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-rose-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-rose-50 shadow-sm"
                        aria-label="Remove from board"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>

                      <span className={`absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full
                        ${item.type === "collection" ? "bg-accent/90 text-white" : "bg-primary/90 text-white"}`}>
                        {item.type}
                      </span>
                    </div>

                    <div className="p-4 flex flex-col flex-grow">
                      {item.rating && (
                        <div className="flex items-center gap-1 mb-1.5">
                          <Star className="w-3 h-3 fill-accent text-accent" />
                          <span className="text-xs text-muted-foreground">{item.rating}</span>
                        </div>
                      )}
                      <p className="text-sm font-medium text-foreground line-clamp-2 leading-tight mb-3 flex-grow">
                        {item.title}
                      </p>
                      {item.price !== undefined && (
                        <div className="flex items-center justify-between mt-auto">
                          <span className="font-semibold text-sm text-foreground">${item.price.toFixed(2)}</span>
                          <button
                            onClick={() => window.open("#", "_blank")}
                            className="text-[11px] text-primary font-medium hover:underline"
                            data-testid={`button-view-${item.id}`}
                          >
                            View
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
