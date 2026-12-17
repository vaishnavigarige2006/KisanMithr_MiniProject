const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const CropInfo = require("../models/CropInfo");

// Get all crop names
router.get("/", async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                success: false,
                message: "Database is not connected."
            });
        }

        const crops = await CropInfo.find({})
            .select("name slug")
            .sort({ name: 1 });

        res.json({
            success: true,
            crops
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch crops."
        });
    }
});

// Get individual crop information
router.get("/:slug", async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                success: false,
                message: "Database is not connected."
            });
        }

        const crop = await CropInfo.findOne({
            slug: req.params.slug.toLowerCase()
        });

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: "Crop information not found."
            });
        }

        res.json({
            success: true,
            crop
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch crop information."
        });
    }
});

module.exports = router;