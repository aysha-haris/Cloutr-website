import { Router, type IRouter } from "express";
import healthRouter from "./health";
import affiliateLinksRouter from "./affiliateLinks";
import productsRouter from "./products";
import categoriesRouter from "./categories";

const router: IRouter = Router();

router.use(healthRouter);
router.use(affiliateLinksRouter);
router.use(productsRouter);
router.use(categoriesRouter);

export default router;
