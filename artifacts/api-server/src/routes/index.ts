import { Router, type IRouter } from "express";
import healthRouter from "./health";
import rssRouter from "./rss";
import contentRouter from "./content";
import pinterestRouter from "./pinterest";
import affiliatesRouter from "./affiliates";

const router: IRouter = Router();


router.use("/health", healthRouter);
router.use("/rss", rssRouter);
router.use("/content", contentRouter);
router.use("/pinterest", pinterestRouter);
router.use("/affiliates", affiliatesRouter);

export default router;
