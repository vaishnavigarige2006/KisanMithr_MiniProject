const mongoose = require("mongoose");

const marketPriceSchema = new mongoose.Schema({

    district: {
        type: String,
        required: true,
        trim: true
    },

    mandi: {
        type: String,
        required: true,
        trim: true
    },

    crop: {
        type: String,
        required: true,
        trim: true
    },

    date: {
        type: Date,
        required: true
    },

    // Today's fixed price
    currentPrice: {
        type: Number,
        required: true
    },

    // Fixed 7-day minimum price
    minPrice: {
        type: Number,
        required: true
    },

    // Fixed 7-day maximum price
    maxPrice: {
        type: Number,
        required: true
    },

    source: {
        type: String,
        default: "Market Data"
    }

}, { timestamps: true });

marketPriceSchema.index({
    district: 1,
    mandi: 1,
    crop: 1,
    date: -1
});

module.exports = mongoose.model(
    "MarketPrice",
    marketPriceSchema
);