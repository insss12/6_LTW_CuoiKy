import { Router } from "express";
import { proxyImage } from "../controllers/imageProxyController.js";

const router = Router();

router.get("/", proxyImage);

export default router;
