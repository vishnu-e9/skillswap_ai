const express = require("express");
const router = express.Router();

const {
  createSkill,
  getSkills,
  updateSkill,deleteSkill,searchSkills
} = require("../controllers/skillController");

const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createSkill);
router.get("/", getSkills);
router.put("/:id", protect, updateSkill);
router.delete("/:id", protect, deleteSkill);
router.get("/search", searchSkills);
module.exports = router;