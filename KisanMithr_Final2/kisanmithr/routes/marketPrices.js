const router = require("express").Router();

const { auth } = require("../middleware/auth");
const MarketPrice = require("../models/MarketPrice");

router.use(auth);


// ==========================================
// 1. GET ALL AVAILABLE DISTRICTS
// ==========================================

router.get("/districts", async (req, res) => {
    try {

        const districts = await MarketPrice.distinct("district");

        return res.json(districts.sort());

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Unable to retrieve districts"
        });
    }
});


// ==========================================
// 2. GET CROPS BASED ON DISTRICT
// ==========================================

router.get("/crops", async (req, res) => {
    try {

        const { district } = req.query;

        if (!district) {
            return res.status(400).json({
                error: "Please select a district"
            });
        }

        const crops = await MarketPrice.distinct("crop", {
            district
        });

        return res.json(crops.sort());

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Unable to retrieve crops"
        });
    }
});


// ==========================================
// 3. GET DISTRICT-LEVEL CROP PRICE SUMMARY
// ==========================================

router.get("/search", async (req, res) => {
    try {

        const { district, crop } = req.query;

        if (!district || !crop) {
            return res.status(400).json({
                error: "Please select district and crop"
            });
        }

        // Find the latest stored record
        const latestRecord = await MarketPrice.findOne({
            district,
            crop
        }).sort({
            date: -1
        });

        // If no records are available
        if (!latestRecord) {

            return res.json({
                district,
                crop,
                currentPrice: null,
                minPrice: null,
                maxPrice: null,
                date: null,
                unit: "per quintal",
                source: "Stored demonstration price records",
                message: "Price is not available"
            });
        }

        // Find all records for the latest date
        const latestDateStart = new Date(latestRecord.date);

        latestDateStart.setUTCHours(0, 0, 0, 0);

        const latestDateEnd = new Date(latestDateStart);

        latestDateEnd.setUTCDate(
            latestDateEnd.getUTCDate() + 1
        );

        const latestDayRecords = await MarketPrice.find({
            district,
            crop,
            date: {
                $gte: latestDateStart,
                $lt: latestDateEnd
            }
        });

        // Calculate average for district-level summary
        const average = (field) => {

            const values = latestDayRecords
                .map(record => Number(record[field]))
                .filter(value =>
                    Number.isFinite(value) && value > 0
                );

            if (values.length === 0) {
                return null;
            }

            return Number(
                (
                    values.reduce(
                        (total, value) => total + value,
                        0
                    ) / values.length
                ).toFixed(2)
            );
        };

        // Get three separate fixed prices
        const currentPrice = average("currentPrice");

        const minPrice = average("minPrice");

        const maxPrice = average("maxPrice");

        return res.json({

            district,

            crop,

            currentPrice,

            minPrice,

            maxPrice,

            date: latestRecord.date,

            unit: "per quintal",

            source: "Stored demonstration price records",

            message: "Fixed crop prices retrieved successfully"

        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Unable to retrieve market prices"
        });
    }
});


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;