import { Link } from "wouter";
import { motion } from "framer-motion";

interface ArticleCardProps {
  article: {
    slug: string;
    title: string;
    image: string;
    excerpt: string;
  };
  index?: number;
}

export default function ArticleCard({ article, index = 0 }: ArticleCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link href={`/blog/${article.slug}`} className="group block">
        <div className="rounded-[20px] overflow-hidden aspect-[16/10] mb-4 relative shadow-sm">
          <img 
            src={article.image} 
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300" />
        </div>
        <h3 className="font-serif text-lg font-semibold text-foreground group-hover:text-primary transition-colors leading-tight mb-2">
          {article.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {article.excerpt}
        </p>
        <span className="inline-block mt-3 text-xs font-medium text-accent uppercase tracking-wider group-hover:underline">
          Read More
        </span>
      </Link>
    </motion.div>
  );
}
