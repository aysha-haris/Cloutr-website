import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import {
  GetProductOverridesResponse,
  UpsertProductOverrideParams,
  UpsertProductOverrideBody,
  UpsertProductOverrideResponse,
  DeleteProductOverrideParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeRow(row: typeof productsTable.$inferSelect) {
  return {
    ...row,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const rows = await db.select().from(productsTable);
  res.json(GetProductOverridesResponse.parse(rows.map(serializeRow)));
});

router.put("/products/:productId", async (req, res): Promise<void> => {
  const params = UpsertProductOverrideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpsertProductOverrideBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const values = {
    productId: params.data.productId,
    title: body.data.title ?? null,
    category: body.data.category ?? null,
    imageUrl: body.data.imageUrl ?? null,
  };

  const [row] = await db
    .insert(productsTable)
    .values(values)
    .onConflictDoUpdate({
      target: productsTable.productId,
      set: { title: values.title, category: values.category, imageUrl: values.imageUrl },
    })
    .returning();

  res.json(UpsertProductOverrideResponse.parse(serializeRow(row)));
});

router.delete("/products/:productId", async (req, res): Promise<void> => {
  const params = DeleteProductOverrideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(productsTable)
    .where(eq(productsTable.productId, params.data.productId))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Product override not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
