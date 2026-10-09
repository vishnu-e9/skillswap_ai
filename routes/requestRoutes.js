
const express = require("express");

console.log("✅ requestRoutes.js loaded");

const router = express.Router();

const {
    sendRequest,
    updateRequestStatus,
    getRequests
} = require("../controllers/requestController");

const { protect } = require("../middleware/authMiddleware");

// Test route
router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Request route is working"
    });
});

// Send a request
router.post("/", protect, sendRequest);

// Get requests for logged-in user
router.get("/", protect, getRequests);

// Accept or reject request
router.put("/:id", protect, updateRequestStatus);

module.exports = router;