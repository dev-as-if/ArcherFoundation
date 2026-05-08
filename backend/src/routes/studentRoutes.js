import { Router } from "express";
import {
  createStudent,
  deleteStudent,
  getStudent,
  listStudents,
  suggestRegistration,
  updateStudent
} from "../controllers/studentController.js";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/uploadMiddleware.js";

const router = Router();

router.use(protect, authorize("Admin"));
router.get("/", listStudents);
router.get("/suggest-registration", suggestRegistration);
router.post("/", upload.single("photo"), createStudent);
router.get("/:id", getStudent);
router.put("/:id", upload.single("photo"), updateStudent);
router.delete("/:id", deleteStudent);

export default router;
