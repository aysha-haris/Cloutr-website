import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, affiliateLinksTable } from "@workspace/db";
import {
  GetAffiliateLinksResponse,
  UpsertAffiliateLinkParams,
  UpsertAffiliateLinkBody,
  UpsertAffiliateLinkResponse,
  DeleteAffiliateLinkParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeRow(row: typeof affiliateLinksTable.$inferSelect) {
  return {
    ...row,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
  };
}

router.get("/affiliate-links", async (req, res): Promise<void> => {
  const rows = await db.select().from(affiliateLinksTable);
  res.json(GetAffiliateLinksResponse.parse(rows.map(serializeRow)));
});

router.put("/affiliate-links/:productId", async (req, res): Promise<void> => {
  const params = UpsertAffiliateLinkParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpsertAffiliateLinkBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const values = {
    productId: params.data.productId,
    url: body.data.url ?? "",
    price: body.data.price ?? null,
  };

  const [row] = await db
    .insert(affiliateLinksTable)
    .values(values)
    .onConflictDoUpdate({
      target: affiliateLinksTable.productId,
      set: { url: values.url, price: values.price },
    })
    .returning();

  res.json(UpsertAffiliateLinkResponse.parse(serializeRow(row)));
});

router.delete("/affiliate-links/:productId", async (req, res): Promise<void> => {
  const params = DeleteAffiliateLinkParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(affiliateLinksTable)
    .where(eq(affiliateLinksTable.productId, params.data.productId))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Affiliate link not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
