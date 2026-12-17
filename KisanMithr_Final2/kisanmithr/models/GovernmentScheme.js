
const mongoose = require("mongoose");

const governmentSchemeSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },

        eligibility: {
            type: String,
            default: "",
            maxlength: 2000
        },

        benefits: {
            type: String,
            default: "",
            maxlength: 2000
        },

        documents: {
            type: String,
            default: "",
            maxlength: 2000
        },

        applicationProcess: {
            type: String,
            default: "",
            maxlength: 2000
        },

        applicationUrl: {
            type: String,
            default: ""
        },

        department: {
            type: String,
            default: ""
        },

        published: {
            type: Boolean,
            default: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "GovernmentScheme",
    governmentSchemeSchema
);
