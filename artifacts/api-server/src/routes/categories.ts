import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, categoriesTable } from "@workspace/db";
import {
  GetCategoriesResponse,
  UpsertCategoryParams,
  UpsertCategoryBody,
  UpsertCategoryResponse,
  DeleteCategoryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeRow(row: typeof categoriesTable.$inferSelect) {
  return {
    ...row,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
  };
}

router.get("/categories", async (req, res): Promise<void> => {
  const rows = await db.select().from(categoriesTable).orderBy(categoriesTable.sortOrder);
  res.json(GetCategoriesResponse.parse(rows.map(serializeRow)));
});

router.put("/categories/:categoryId", async (req, res): Promise<void> => {
  const params = UpsertCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpsertCategoryBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const values = {
    id: params.data.categoryId,
    name: body.data.name,
    description: body.data.description ?? null,
    imageUrl: body.data.imageUrl ?? null,
    sortOrder: body.data.sortOrder ?? 0,
  };

  const [row] = await db
    .insert(categoriesTable)
    .values(values)
    .onConflictDoUpdate({
      target: categoriesTable.id,
      set: {
        name: values.name,
        description: values.description,
        imageUrl: values.imageUrl,
        sortOrder: values.sortOrder,
      },
    })
    .returning();

  res.json(UpsertCategoryResponse.parse(serializeRow(row)));
});

router.delete("/categories/:categoryId", async (req, res): Promise<void> => {
  const params = DeleteCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(categoriesTable)
    .where(eq(categoriesTable.id, params.data.categoryId))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
