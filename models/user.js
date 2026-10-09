const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
    name: {
        type: String,
        required: true,
    },

    email: {
        type: String,
        required: true,
        unique: true,
    },

    password: {
        type: String,
        required: true,
    },

    college: String,
    branch: String,
    year: Number,
    bio: String,
    profileImage: String,

    skillsToTeach: [String],
    skillsToLearn: [String],

    availability: String,
},
{
    timestamps: true,
});

module.exports = mongoose.model("User", userSchema);