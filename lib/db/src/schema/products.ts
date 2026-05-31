import { pgTable, integer, text, timestamp } from "drizzle-orm/pg-core";

export const productsTable = pgTable("products", {
  productId: integer("product_id").primaryKey(),
  title: text("title"),
  category: text("category"),
  imageUrl: text("image_url"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type ProductOverride = typeof productsTable.$inferSelect;
