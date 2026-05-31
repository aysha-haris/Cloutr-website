import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ProductCardProps {
  product: {
    id: number;
    title: string;
    price: number;
    rating: number;
    image: string;
  };
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
    >
      <Card className="overflow-hidden border-none shadow-sm hover:shadow-lg transition-all duration-300 rounded-[20px] bg-card h-full flex flex-col group cursor-pointer">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img 
            src={product.image} 
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        <CardContent className="p-5 flex flex-col flex-grow">
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3.5 h-3.5 fill-accent text-accent" />
            <span className="text-xs font-medium text-muted-foreground">{product.rating}</span>
          </div>
          <h3 className="font-medium text-foreground text-sm leading-tight mb-2 line-clamp-2 flex-grow">
            {product.title}
          </h3>
          <div className="flex items-center justify-between mt-auto pt-4">
            <span className="font-semibold text-foreground">${product.price.toFixed(2)}</span>
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-full text-xs border-primary/20 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                window.open('#', '_blank');
              }}
            >
              View on Amazon
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
