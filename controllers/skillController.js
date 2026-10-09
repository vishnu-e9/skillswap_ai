const Skill = require("../models/skill");

// Create Skill
const createSkill = async (req, res) => {
    try {
        const { title, category, description, level } = req.body;

        const skill = await Skill.create({
            title,
            category,
            description,
            level,
            user: req.user._id || req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Skill created successfully",
            skill
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Skills
const getSkills = async (req, res) => {
    try {
        const skills = await Skill.find().populate("user", "name email");

        res.status(200).json({
            success: true,
            count: skills.length,
            skills
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Update Skill
const updateSkill = async (req, res) => {
    try {
        const skill = await Skill.findById(req.params.id);

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found"
            });
        }

        if (skill.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: "Not authorized"
            });
        }

        const updatedSkill = await Skill.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: "Skill updated successfully",
            skill: updatedSkill
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Delete Skill
const deleteSkill = async (req, res) => {
    try {
        const skill = await Skill.findById(req.params.id);

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found"
            });
        }

        if (skill.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: "Not authorized"
            });
        }

        await Skill.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Skill deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Search Skills
const searchSkills = async (req, res) => {
    try {
        const keyword = req.query.keyword || "";

        const skills = await Skill.find({
            $or: [
                { title: { $regex: keyword, $options: "i" } },
                { category: { $regex: keyword, $options: "i" } }
            ]
        }).populate("user", "name email");

        res.status(200).json({
            success: true,
            count: skills.length,
            skills
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
module.exports = {
    createSkill,
    getSkills,
    updateSkill,
    deleteSkill,
    searchSkills
};