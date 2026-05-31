import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useBoard } from "@/lib/BoardContext";
import { useToast } from "@/hooks/use-toast";

interface CollectionCardProps {
  collection: {
    id: number;
    title: string;
    image: string;
  };
  index?: number;
}

export default function CollectionCard({ collection, index = 0 }: CollectionCardProps) {
  const { isSaved, saveItem, removeItem } = useBoard();
  const { toast } = useToast();
  const saved = isSaved(`collection-${collection.id}`);

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const id = `collection-${collection.id}`;
    if (saved) {
      removeItem(id);
      toast({ description: "Removed from your board." });
    } else {
      saveItem({
        id,
        type: "collection",
        title: collection.title,
        image: collection.image,
      });
      toast({ description: "Collection saved to your board!" });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative aspect-square md:aspect-[4/5] rounded-[24px] overflow-hidden group cursor-pointer shadow-md hover:shadow-xl transition-all duration-500"
      data-testid={`card-collection-${collection.id}`}
    >
      <img
        src={collection.image}
        alt={collection.title}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

      <button
        onClick={handleSave}
        data-testid={`button-save-collection-${collection.id}`}
        className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm transition-all duration-300 shadow-md z-10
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

      <div className="absolute inset-x-0 bottom-0 p-6 transform transition-transform duration-300 group-hover:-translate-y-2">
        <h3 className="font-serif text-white text-xl md:text-2xl font-bold leading-tight drop-shadow-md">
          {collection.title}
        </h3>
        <div className="mt-4 w-10 h-1 bg-accent rounded-full transform origin-left transition-all duration-300 scale-x-0 group-hover:scale-x-100" />
      </div>
    </motion.div>
  );
}
