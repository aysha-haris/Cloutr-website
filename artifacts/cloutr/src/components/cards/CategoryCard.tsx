import { Link } from "wouter";
import { motion } from "framer-motion";

interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    image: string;
    description: string;
  };
  index?: number;
  className?: string;
}

export default function CategoryCard({ category, index = 0, className = "" }: CategoryCardProps) {
  return (
    <Link href={`/category/${category.id}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.1 }}
        className={`relative overflow-hidden rounded-[24px] group cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 ${className}`}
      >
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/60 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-300" />
        <img 
          src={category.image} 
          alt={category.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute bottom-0 left-0 p-6 z-20 w-full">
          <h3 className="text-white font-serif text-2xl font-bold mb-1">{category.name}</h3>
          <p className="text-white/80 text-sm font-medium transform translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            {category.description}
          </p>
        </div>
      </motion.div>
    </Link>
  );
}
