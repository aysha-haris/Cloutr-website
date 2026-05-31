import { motion } from "framer-motion";

interface CollectionCardProps {
  collection: {
    id: number;
    title: string;
    image: string;
  };
  index?: number;
}

export default function CollectionCard({ collection, index = 0 }: CollectionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative aspect-square md:aspect-[4/5] rounded-[24px] overflow-hidden group cursor-pointer shadow-md hover:shadow-xl transition-all duration-500"
    >
      <img 
        src={collection.image} 
        alt={collection.title}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 transform transition-transform duration-300 group-hover:-translate-y-2">
        <h3 className="font-serif text-white text-xl md:text-2xl font-bold leading-tight drop-shadow-md">
          {collection.title}
        </h3>
        <div className="mt-4 w-10 h-1 bg-accent rounded-full transform origin-left transition-all duration-300 scale-x-0 group-hover:scale-x-100" />
      </div>
    </motion.div>
  );
}
