import { Router, type IRouter } from "express";
import healthRouter from "./health";
import affiliateLinksRouter from "./affiliateLinks";

const router: IRouter = Router();

router.use(healthRouter);
router.use(affiliateLinksRouter);

export default router;
