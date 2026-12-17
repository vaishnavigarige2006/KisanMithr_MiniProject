require("dotenv").config();

const mongoose = require("mongoose");
const MarketPrice = require("./models/MarketPrice");

const DEMO_SOURCE = "DEMO ONLY - NOT REAL MARKET PRICES";


// ==========================================
// DISTRICT-WISE CROP LISTS
// ==========================================

const districtCrops = {

    "Adilabad": ["Cotton", "Soybean", "Maize", "Paddy", "Red Gram"],

    "Bhadradri Kothagudem": ["Paddy", "Cotton", "Maize", "Chilli", "Green Gram"],

    "Hanumakonda": ["Paddy", "Cotton", "Maize", "Red Gram"],

    "Hyderabad": ["Tomato", "Onion", "Vegetables"],

    "Jagtial": ["Paddy", "Maize", "Cotton", "Turmeric", "Red Gram"],

    "Jangaon": ["Paddy", "Cotton", "Maize", "Groundnut"],

    "Jayashankar Bhupalpally": ["Paddy", "Cotton", "Maize", "Chilli", "Red Gram"],

    "Jogulamba Gadwal": ["Cotton", "Groundnut", "Red Gram", "Paddy", "Jowar"],

    "Kamareddy": ["Paddy", "Maize", "Soybean", "Cotton", "Turmeric"],

    "Karimnagar": ["Paddy", "Maize", "Cotton", "Red Gram", "Green Gram"],

    "Khammam": ["Paddy", "Cotton", "Maize", "Chilli", "Green Gram", "Black Gram"],

    "Kumuram Bheem Asifabad": ["Cotton", "Soybean", "Maize", "Paddy"],

    "Mahabubabad": ["Paddy", "Cotton", "Maize", "Chilli", "Red Gram"],

    "Mahabubnagar": ["Cotton", "Groundnut", "Red Gram", "Jowar", "Maize"],

    "Mancherial": ["Cotton", "Paddy", "Maize", "Soybean"],

    "Medak": ["Paddy", "Maize", "Cotton", "Red Gram"],

    "Medchal-Malkajgiri": ["Tomato", "Onion", "Vegetables", "Maize"],

    "Mulugu": ["Paddy", "Cotton", "Maize", "Chilli", "Turmeric"],

    "Nagarkurnool": ["Cotton", "Groundnut", "Red Gram", "Jowar", "Paddy", "Maize"],

    "Nalgonda": ["Paddy", "Cotton", "Maize", "Red Gram", "Groundnut", "Green Gram"],

    "Narayanpet": ["Cotton", "Red Gram", "Groundnut", "Jowar"],

    "Nirmal": ["Paddy", "Soybean", "Cotton", "Maize", "Turmeric"],

    "Nizamabad": ["Paddy", "Maize", "Soybean", "Turmeric", "Cotton"],

    "Peddapalli": ["Paddy", "Cotton", "Maize", "Red Gram"],

    "Rajanna Sircilla": ["Paddy", "Cotton", "Maize", "Green Gram"],

    "Rangareddy": ["Cotton", "Maize", "Groundnut", "Vegetables", "Tomato"],

    "Sangareddy": ["Paddy", "Cotton", "Maize", "Soybean", "Red Gram"],

    "Siddipet": ["Paddy", "Cotton", "Maize", "Green Gram", "Red Gram"],

    "Suryapet": ["Paddy", "Cotton", "Maize", "Red Gram", "Groundnut", "Chilli"],

    "Vikarabad": ["Cotton", "Maize", "Red Gram", "Groundnut", "Jowar"],

    "Wanaparthy": ["Cotton", "Groundnut", "Red Gram", "Jowar", "Paddy"],

    "Warangal": ["Paddy", "Cotton", "Maize", "Chilli", "Red Gram", "Green Gram"],

    "Yadadri Bhuvanagiri": ["Paddy", "Cotton", "Maize", "Groundnut", "Red Gram"]

};


// ==========================================
// BASE CROP PRICES
// ==========================================

const cropPrices = {

    "Paddy": 2300,

    "Cotton": 7000,

    "Maize": 2200,

    "Red Gram": 7500,

    "Groundnut": 6000,

    "Jowar": 2800,

    "Soybean": 4500,

    "Turmeric": 12000,

    "Chilli": 10000,

    "Green Gram": 7000,

    "Black Gram": 6500,

    "Vegetables": 2000,

    "Tomato": 1800,

    "Onion": 2500

};


// ==========================================
// GET TODAY'S DATE IN INDIA
// ==========================================

function getIndiaToday() {

    const parts = new Intl.DateTimeFormat("en-CA", {

        timeZone: "Asia/Kolkata",

        year: "numeric",

        month: "2-digit",

        day: "2-digit"

    }).formatToParts(new Date());

    const values = {};

    parts.forEach(part => {

        values[part.type] = part.value;

    });

    return `${values.year}-${values.month}-${values.day}`;
}


// ==========================================
// GENERATE DATE STRINGS
// ==========================================

function getDateString(offset) {

    const date = new Date(
        `${getIndiaToday()}T00:00:00Z`
    );

    date.setUTCDate(
        date.getUTCDate() + offset
    );

    return date.toISOString().slice(0, 10);
}


// ==========================================
// GENERATE FIXED PRICE RECORDS
// ==========================================

function generateRecords() {

    const records = [];

    Object.entries(districtCrops).forEach(
        ([district, crops], districtIndex) => {

            const mandi = `${district} Demo Mandi`;

            crops.forEach((crop, cropIndex) => {

                const basePrice = cropPrices[crop];

                // Fixed today's price
                const currentPrice =
                    basePrice +
                    (districtIndex * 11) +
                    (cropIndex * 7);

                // Fixed minimum price
                const minPrice = currentPrice - 100;

                // Fixed maximum price
                const maxPrice = currentPrice + 150;

                // Generate records for the last 7 days and today
                for (let dayOffset = -7; dayOffset <= 0; dayOffset++) {

                    const dateString = getDateString(dayOffset);

                    records.push({

                        district,

                        mandi,

                        crop,

                        date: new Date(
                            `${dateString}T12:00:00+05:30`
                        ),

                        currentPrice,

                        minPrice,

                        maxPrice,

                        source: DEMO_SOURCE

                    });

                }

            });

        }
    );

    return records;
}


// ==========================================
// INSERT RECORDS INTO MONGODB
// ==========================================

async function seedMarketPrices() {

    try {

        if (!process.env.MONGODB_URI) {

            throw new Error(
                "MONGODB_URI is missing in .env"
            );

        }

        await mongoose.connect(
            process.env.MONGODB_URI
        );

        console.log("MongoDB connected successfully");


        // Remove only previous demonstration records
        await MarketPrice.deleteMany({

            source: DEMO_SOURCE

        });


        const records = generateRecords();


        const result = await MarketPrice.insertMany(
            records
        );


        console.log("--------------------------------");

        console.log(
            "DEMO DATA INSERTED SUCCESSFULLY"
        );

        console.log("--------------------------------");

        console.log(
            "Total districts:",
            Object.keys(districtCrops).length
        );

        console.log(
            "Total unique crops:",
            new Set(
                Object.values(districtCrops).flat()
            ).size
        );

        console.log(
            "Total records inserted:",
            result.length
        );

        
    } catch (error) {

        console.error(
            "Import failed:",
            error.message
        );

    } finally {

        await mongoose.disconnect();

    }

}


seedMarketPrices();