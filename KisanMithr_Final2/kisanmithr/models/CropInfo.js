const mongoose = require("mongoose");

const diseaseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    symptoms: {
        type: String,
        required: true
    },
    prevention: {
        type: String,
        required: true
    }
}, { _id: false });

const cropInfoSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    soilTypes: {
        type: [String],
        required: true
    },
    diseases: {
        type: [diseaseSchema],
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("CropInfo", cropInfoSchema);