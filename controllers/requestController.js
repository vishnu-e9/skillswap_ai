const Request = require("../models/request");
const Skill = require("../models/skill");

// ==========================================
// SEND REQUEST
// ==========================================
const sendRequest = async (req, res) => {
    try {
        const { skillId } = req.body;

        // Check skillId
        if (!skillId) {
            return res.status(400).json({
                success: false,
                message: "skillId is required"
            });
        }

        // Check whether skill exists
        const skill = await Skill.findById(skillId);

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found"
            });
        }

        // Create request
        const request = await Request.create({
            sender: req.user.id,
            receiver: skill.user,
            skill: skillId,
            status: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Request sent successfully",
            request
        });

    } catch (error) {
        console.error("SEND REQUEST ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// GET REQUESTS
// ==========================================
const getRequests = async (req, res) => {
    try {
        const requests = await Request.find({
            receiver: req.user.id
        })
            .populate("sender", "name email")
            .populate("skill", "title description");

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("GET REQUESTS ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// UPDATE REQUEST STATUS
// ==========================================
const updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Check status
        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be accepted or rejected"
            });
        }

        // Find request
        const request = await Request.findById(id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Request not found"
            });
        }

        // Only receiver can update request
        if (request.receiver.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this request"
            });
        }

        // Update status
        request.status = status;

        await request.save();

        res.status(200).json({
            success: true,
            message: `Request ${status} successfully`,
            request
        });

    } catch (error) {
        console.error("UPDATE REQUEST ERROR:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==========================================
// EXPORT
// ==========================================
module.exports = {
    sendRequest,
    getRequests,
    updateRequestStatus
};