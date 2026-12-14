import { Router } from "express";
import {
  generatePractice,
  reviewPracticeAnswer
} from "../controllers/practice.js";

const router = Router();

router.post("/generate", generatePractice);
router.post("/review", reviewPracticeAnswer);

export default router;
