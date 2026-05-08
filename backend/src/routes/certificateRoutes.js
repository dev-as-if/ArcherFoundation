import { Router } from "express";
import { generateCertificate, previewById, validateById, validateManual } from "../controllers/certificateController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/validate", validateById);
router.post("/validate-manual", validateManual);
router.get("/preview/:certificateId", previewById);
router.get("/generate/:studentId", protect, authorize("Admin"), generateCertificate);

export default router;
