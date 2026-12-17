require("dotenv").config();

const mongoose = require("mongoose");
const CropInfo = require("./models/CropInfo");

const cropData = [

    // 1. Paddy
    {
        name: "Paddy",
        slug: "paddy",
        soilTypes: ["Clay Soil", "Clay Loam Soil", "Alluvial Soil"],
        diseases: [
            {
                name: "Rice Blast",
                symptoms: "Diamond-shaped spots with grey centres and brown edges on leaves.",
                prevention: "Use healthy seeds, grow resistant varieties, maintain proper field spacing and remove infected plant debris."
            },
            {
                name: "Bacterial Leaf Blight",
                symptoms: "Yellowing and drying of leaf edges, followed by long yellow or white lesions.",
                prevention: "Use healthy seeds, avoid excessive nitrogen application and maintain field sanitation."
            },
            {
                name: "Sheath Blight",
                symptoms: "Oval greenish-grey lesions on leaf sheaths that later turn brown.",
                prevention: "Maintain proper spacing, avoid excessive nitrogen and remove infected plant residues."
            }
        ]
    },

    // 2. Cotton
    {
        name: "Cotton",
        slug: "cotton",
        soilTypes: ["Black Cotton Soil", "Red Soil", "Alluvial Soil"],
        diseases: [
            {
                name: "Bacterial Blight",
                symptoms: "Angular water-soaked spots on leaves that turn brown or black.",
                prevention: "Use healthy seeds, grow resistant varieties and remove infected plant debris."
            },
            {
                name: "Fusarium Wilt",
                symptoms: "Yellowing of leaves, wilting and browning of internal stem tissues.",
                prevention: "Use resistant varieties, practise crop rotation and maintain proper field drainage."
            },
            {
                name: "Alternaria Leaf Spot",
                symptoms: "Brown circular spots with concentric rings on leaves.",
                prevention: "Remove infected leaves, maintain proper spacing and avoid prolonged leaf wetness."
            }
        ]
    },

    // 3. Maize
    {
        name: "Maize",
        slug: "maize",
        soilTypes: ["Well-drained Loamy Soil", "Sandy Loam Soil", "Red Soil"],
        diseases: [
            {
                name: "Turcicum Leaf Blight",
                symptoms: "Long cigar-shaped grey or brown lesions on leaves.",
                prevention: "Grow resistant varieties, practise crop rotation and remove infected crop residues."
            },
            {
                name: "Downy Mildew",
                symptoms: "Yellow stripes on leaves and white fungal growth on the lower leaf surface.",
                prevention: "Use healthy seeds, grow resistant varieties and remove infected plants."
            },
            {
                name: "Stalk Rot",
                symptoms: "Lower stem becomes weak, discoloured and may break easily.",
                prevention: "Maintain balanced crop nutrition, avoid water stress and remove infected crop residues."
            }
        ]
    },

    // 4. Red Gram
    {
        name: "Red Gram",
        slug: "red-gram",
        soilTypes: ["Black Soil", "Red Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Fusarium Wilt",
                symptoms: "Yellowing, drooping and drying of leaves, sometimes affecting one side of the plant.",
                prevention: "Use resistant varieties, practise crop rotation and use healthy seeds."
            },
            {
                name: "Sterility Mosaic Disease",
                symptoms: "Excessive branching, small leaves and failure to produce flowers and pods.",
                prevention: "Grow resistant varieties, remove infected plants and control the mite vector."
            },
            {
                name: "Phytophthora Blight",
                symptoms: "Water-soaked lesions on stems and branches, followed by wilting and drying.",
                prevention: "Ensure proper drainage, use healthy seeds and avoid waterlogging."
            }
        ]
    },

    // 5. Green Gram
    {
        name: "Green Gram",
        slug: "green-gram",
        soilTypes: ["Sandy Loam Soil", "Red Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Yellow Mosaic Disease",
                symptoms: "Yellow and green patches on leaves, reduced growth and smaller pods.",
                prevention: "Grow resistant varieties, remove infected plants and manage whitefly populations."
            },
            {
                name: "Powdery Mildew",
                symptoms: "White powder-like patches on leaves and stems.",
                prevention: "Maintain proper spacing, remove infected plant parts and grow resistant varieties."
            },
            {
                name: "Cercospora Leaf Spot",
                symptoms: "Small brown or reddish spots on leaves that may join together.",
                prevention: "Use healthy seeds, remove infected residues and practise crop rotation."
            }
        ]
    },

    // 6. Black Gram
    {
        name: "Black Gram",
        slug: "black-gram",
        soilTypes: ["Black Soil", "Red Soil", "Sandy Loam Soil"],
        diseases: [
            {
                name: "Yellow Mosaic Disease",
                symptoms: "Yellow mosaic patterns on leaves and reduced pod formation.",
                prevention: "Use resistant varieties, remove infected plants and manage whitefly populations."
            },
            {
                name: "Leaf Crinkle Disease",
                symptoms: "Leaves become crinkled, twisted and irregular in shape.",
                prevention: "Use healthy seeds, remove infected plants and manage insect vectors."
            },
            {
                name: "Cercospora Leaf Spot",
                symptoms: "Brown circular spots on leaves that may cause premature leaf drying.",
                prevention: "Practise crop rotation, remove infected plant debris and maintain field sanitation."
            }
        ]
    },

    // 7. Soybean
    {
        name: "Soybean",
        slug: "soybean",
        soilTypes: ["Black Soil", "Clay Loam Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Soybean Rust",
                symptoms: "Small brown or reddish pustules on the lower surface of leaves.",
                prevention: "Grow resistant varieties, monitor crops regularly and remove infected crop residues."
            },
            {
                name: "Yellow Mosaic Disease",
                symptoms: "Yellow patches on leaves, stunted growth and reduced seed production.",
                prevention: "Remove infected plants, use resistant varieties and manage whitefly populations."
            },
            {
                name: "Charcoal Rot",
                symptoms: "Wilting, drying and grey-black discolouration inside the lower stem.",
                prevention: "Use healthy seeds, maintain proper soil moisture and practise crop rotation."
            }
        ]
    },

    // 8. Groundnut
    {
        name: "Groundnut",
        slug: "groundnut",
        soilTypes: ["Sandy Loam Soil", "Red Soil", "Light Loamy Soil"],
        diseases: [
            {
                name: "Tikka Leaf Spot",
                symptoms: "Brown or black circular spots on leaves, followed by yellowing and leaf fall.",
                prevention: "Use healthy seeds, practise crop rotation and remove infected plant residues."
            },
            {
                name: "Groundnut Rust",
                symptoms: "Small orange-brown pustules on the lower surface of leaves.",
                prevention: "Grow resistant varieties, maintain proper spacing and remove infected residues."
            },
            {
                name: "Stem Rot",
                symptoms: "White fungal growth near the soil surface and rotting of stems.",
                prevention: "Use healthy seeds, avoid excessive soil moisture and maintain field sanitation."
            }
        ]
    },

    // 9. Wheat
    {
        name: "Wheat",
        slug: "wheat",
        soilTypes: ["Loamy Soil", "Clay Loam Soil", "Alluvial Soil"],
        diseases: [
            {
                name: "Leaf Rust",
                symptoms: "Small orange-brown powdery pustules on leaves.",
                prevention: "Grow resistant varieties, use healthy seeds and monitor crops regularly."
            },
            {
                name: "Powdery Mildew",
                symptoms: "White powdery patches on leaves and stems.",
                prevention: "Maintain proper spacing, avoid excessive nitrogen and grow resistant varieties."
            },
            {
                name: "Loose Smut",
                symptoms: "Grain heads are replaced by black powdery masses of fungal spores.",
                prevention: "Use certified healthy seeds and suitable seed treatment recommended by agricultural experts."
            }
        ]
    },

    // 10. Jowar
    {
        name: "Jowar",
        slug: "jowar",
        soilTypes: ["Black Soil", "Red Soil", "Sandy Loam Soil"],
        diseases: [
            {
                name: "Grain Mold",
                symptoms: "Discolouration and fungal growth on grains, especially during wet weather."
                ,
                prevention: "Grow suitable varieties, harvest at the right stage and dry grains properly."
            },
            {
                name: "Anthracnose",
                symptoms: "Small reddish-brown or dark spots on leaves and stems.",
                prevention: "Use healthy seeds, practise crop rotation and remove infected plant residues."
            },
            {
                name: "Downy Mildew",
                symptoms: "Yellow stripes on leaves with white fungal growth on the lower surface.",
                prevention: "Use resistant varieties and remove infected plants from the field."
            }
        ]
    },

    // 11. Bajra
    {
        name: "Bajra",
        slug: "bajra",
        soilTypes: ["Sandy Soil", "Sandy Loam Soil", "Red Soil"],
        diseases: [
            {
                name: "Downy Mildew",
                symptoms: "Yellow stripes on leaves and white fungal growth on the lower leaf surface.",
                prevention: "Grow resistant varieties, use healthy seeds and remove infected plants."
            },
            {
                name: "Ergot",
                symptoms: "Sticky honeydew-like droplets appear on flowers and dark fungal bodies may develop in grains.",
                prevention: "Use healthy seeds, remove infected earheads and grow resistant varieties."
            },
            {
                name: "Rust",
                symptoms: "Small reddish-brown pustules develop on leaf surfaces.",
                prevention: "Maintain field sanitation, grow resistant varieties and remove infected residues."
            }
        ]
    },

    // 12. Sesame
    {
        name: "Sesame",
        slug: "sesame",
        soilTypes: ["Sandy Loam Soil", "Red Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Phyllody",
                symptoms: "Flowers turn green and leafy, and normal seed formation is reduced.",
                prevention: "Remove infected plants, use healthy seeds and manage insect vectors."
            },
            {
                name: "Alternaria Leaf Spot",
                symptoms: "Dark brown circular spots on leaves.",
                prevention: "Use healthy seeds, practise crop rotation and remove infected plant residues."
            },
            {
                name: "Fusarium Wilt",
                symptoms: "Yellowing, wilting and drying of plants.",
                prevention: "Use resistant varieties, practise crop rotation and maintain proper drainage."
            }
        ]
    },

    // 13. Sunflower
    {
        name: "Sunflower",
        slug: "sunflower",
        soilTypes: ["Black Soil", "Red Soil", "Sandy Loam Soil"],
        diseases: [
            {
                name: "Alternaria Leaf Blight",
                symptoms: "Dark brown spots with concentric rings on leaves.",
                prevention: "Use healthy seeds, remove infected residues and maintain proper spacing."
            },
            {
                name: "Downy Mildew",
                symptoms: "Yellow patches on upper leaf surfaces and white fungal growth below.",
                prevention: "Grow resistant varieties, use healthy seeds and remove infected plants."
            },
            {
                name: "Sclerotinia Stem Rot",
                symptoms: "Stem becomes soft and rots, sometimes showing white fungal growth.",
                prevention: "Practise crop rotation, avoid waterlogging and remove infected plants."
            }
        ]
    },

    // 14. Castor
    {
        name: "Castor",
        slug: "castor",
        soilTypes: ["Red Soil", "Black Soil", "Sandy Loam Soil"],
        diseases: [
            {
                name: "Fusarium Wilt",
                symptoms: "Yellowing, wilting and drying of leaves and branches.",
                prevention: "Use healthy seeds, grow resistant varieties and practise crop rotation."
            },
            {
                name: "Alternaria Leaf Spot",
                symptoms: "Brown circular spots with darker edges on leaves.",
                prevention: "Remove infected leaves, maintain spacing and avoid prolonged leaf wetness."
            },
            {
                name: "Grey Mold",
                symptoms: "Grey fungal growth on flower clusters and seed capsules.",
                prevention: "Maintain proper spacing, remove infected plant parts and avoid excessive moisture."
            }
        ]
    },

    // 15. Turmeric
    {
        name: "Turmeric",
        slug: "turmeric",
        soilTypes: ["Sandy Loam Soil", "Clay Loam Soil", "Rich Organic Soil"],
        diseases: [
            {
                name: "Rhizome Rot",
                symptoms: "Leaves turn yellow, pseudostems wilt and underground rhizomes become soft and rotten.",
                prevention: "Use healthy seed rhizomes, ensure good drainage and remove infected plants."
            },
            {
                name: "Leaf Blotch",
                symptoms: "Brown irregular patches appear on leaves.",
                prevention: "Maintain field sanitation, remove infected leaves and avoid overcrowding."
            },
            {
                name: "Leaf Spot",
                symptoms: "Small brown spots appear on leaves and may enlarge over time.",
                prevention: "Use healthy planting material, remove infected leaves and maintain proper spacing."
            }
        ]
    },

    // 16. Chilli
    {
        name: "Chilli",
        slug: "chilli",
        soilTypes: ["Red Soil", "Black Soil", "Sandy Loam Soil"],
        diseases: [
            {
                name: "Anthracnose / Fruit Rot",
                symptoms: "Dark sunken circular spots on fruits, sometimes with pinkish spore masses.",
                prevention: "Use healthy seeds, remove infected fruits and avoid overhead irrigation."
            },
            {
                name: "Powdery Mildew",
                symptoms: "White powdery growth on leaves followed by yellowing and leaf fall.",
                prevention: "Maintain proper spacing, remove infected leaves and grow suitable resistant varieties."
            },
            {
                name: "Chilli Leaf Curl Disease",
                symptoms: "Leaves curl upward or downward, become small and show stunted plant growth.",
                prevention: "Remove infected plants, use healthy seedlings and manage whitefly and thrips populations."
            }
        ]
    },

    // 17. Tomato
    {
        name: "Tomato",
        slug: "tomato",
        soilTypes: ["Red Soil", "Sandy Loam Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Early Blight",
                symptoms: "Brown leaf spots with concentric ring patterns, often starting on older leaves.",
                prevention: "Remove infected leaves, practise crop rotation and avoid wetting foliage."
            },
            {
                name: "Bacterial Wilt",
                symptoms: "Sudden wilting of green leaves while the plant may initially remain green.",
                prevention: "Use healthy seedlings, practise crop rotation and ensure proper drainage."
            },
            {
                name: "Tomato Leaf Curl Virus",
                symptoms: "Upward curling of leaves, yellowing, reduced leaf size and stunted growth.",
                prevention: "Remove infected plants, use healthy seedlings and manage whitefly populations."
            }
        ]
    },

    // 18. Onion
    {
        name: "Onion",
        slug: "onion",
        soilTypes: ["Sandy Loam Soil", "Alluvial Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Purple Blotch",
                symptoms: "Purple or brown oval spots on leaves and flower stalks.",
                prevention: "Use healthy planting material, remove infected leaves and maintain proper spacing."
            },
            {
                name: "Downy Mildew",
                symptoms: "Pale yellow patches and greyish fungal growth on leaves.",
                prevention: "Avoid overcrowding, ensure good air circulation and remove infected plant residues."
            },
            {
                name: "Basal Rot",
                symptoms: "Yellowing and drying of leaves, followed by rotting of the bulb base.",
                prevention: "Use healthy planting material, practise crop rotation and avoid waterlogging."
            }
        ]
    },

    // 19. Brinjal
    {
        name: "Brinjal",
        slug: "brinjal",
        soilTypes: ["Red Soil", "Black Soil", "Sandy Loam Soil"],
        diseases: [
            {
                name: "Bacterial Wilt",
                symptoms: "Sudden wilting of leaves and branches without initial yellowing.",
                prevention: "Use healthy seedlings, practise crop rotation and remove infected plants."
            },
            {
                name: "Phomopsis Blight",
                symptoms: "Brown leaf spots and rotting of fruits with sunken areas.",
                prevention: "Use healthy seeds, remove infected plant parts and maintain field sanitation."
            },
            {
                name: "Little Leaf Disease",
                symptoms: "Leaves become very small, plants develop excessive branches and flowers may not produce fruits.",
                prevention: "Remove infected plants and manage leafhopper populations."
            }
        ]
    },

    // 20. Okra
    {
        name: "Okra",
        slug: "okra",
        soilTypes: ["Sandy Loam Soil", "Red Soil", "Alluvial Soil"],
        diseases: [
            {
                name: "Yellow Vein Mosaic Disease",
                symptoms: "Yellowing of leaf veins and reduced fruit size.",
                prevention: "Grow resistant varieties, remove infected plants and manage whitefly populations."
            },
            {
                name: "Cercospora Leaf Spot",
                symptoms: "Brown or grey spots on leaves that may cause leaf drying.",
                prevention: "Remove infected leaves, practise crop rotation and maintain field sanitation."
            },
            {
                name: "Powdery Mildew",
                symptoms: "White powdery patches on leaf surfaces.",
                prevention: "Maintain proper spacing and remove infected plant parts."
            }
        ]
    },

    // 21. Cabbage
    {
        name: "Cabbage",
        slug: "cabbage",
        soilTypes: ["Clay Loam Soil", "Sandy Loam Soil", "Rich Organic Soil"],
        diseases: [
            {
                name: "Black Rot",
                symptoms: "Yellow V-shaped lesions develop from leaf edges, with darkening of veins.",
                prevention: "Use healthy seeds, practise crop rotation and remove infected plant residues."
            },
            {
                name: "Downy Mildew",
                symptoms: "Yellow patches on leaves with greyish fungal growth underneath.",
                prevention: "Maintain good air circulation, avoid overcrowding and remove infected leaves."
            },
            {
                name: "Clubroot",
                symptoms: "Plants become stunted and roots develop swollen, club-shaped growths.",
                prevention: "Use healthy seedlings, practise crop rotation and maintain suitable soil conditions."
            }
        ]
    },

    // 22. Cauliflower
    {
        name: "Cauliflower",
        slug: "cauliflower",
        soilTypes: ["Clay Loam Soil", "Sandy Loam Soil", "Alluvial Soil"],
        diseases: [
            {
                name: "Black Rot",
                symptoms: "Yellow V-shaped lesions on leaves and darkened veins.",
                prevention: "Use healthy seeds, practise crop rotation and remove infected residues."
            },
            {
                name: "Downy Mildew",
                symptoms: "Yellow leaf patches and grey fungal growth on the lower leaf surface.",
                prevention: "Maintain proper spacing, improve air circulation and remove infected leaves."
            },
            {
                name: "Clubroot",
                symptoms: "Swollen and deformed roots with yellowing and wilting of leaves.",
                prevention: "Use healthy seedlings, practise crop rotation and avoid moving infected soil."
            }
        ]
    },

    // 23. Potato
    {
        name: "Potato",
        slug: "potato",
        soilTypes: ["Sandy Loam Soil", "Loamy Soil", "Well-drained Soil"],
        diseases: [
            {
                name: "Late Blight",
                symptoms: "Water-soaked dark patches on leaves and stems, followed by rapid drying.",
                prevention: "Use healthy seed tubers, grow suitable resistant varieties and remove infected plants."
            },
            {
                name: "Early Blight",
                symptoms: "Dark brown leaf spots with concentric rings.",
                prevention: "Use healthy tubers, practise crop rotation and remove infected crop residues."
            },
            {
                name: "Black Scurf",
                symptoms: "Dark black crust-like patches on the surface of potato tubers.",
                prevention: "Use healthy seed tubers, practise crop rotation and maintain field sanitation."
            }
        ]
    },

    // 24. Sweet Potato
    {
        name: "Sweet Potato",
        slug: "sweet-potato",
        soilTypes: ["Sandy Loam Soil", "Red Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Black Rot",
                symptoms: "Dark, dry and sunken patches develop on stored roots.",
                prevention: "Use healthy planting material, handle roots carefully and store them in suitable conditions."
            },
            {
                name: "Fusarium Wilt",
                symptoms: "Yellowing and wilting of leaves with discolouration of internal tissues.",
                prevention: "Use healthy planting material, practise crop rotation and remove infected plants."
            },
            {
                name: "Leaf Spot",
                symptoms: "Brown or dark spots develop on leaves.",
                prevention: "Remove infected leaves, maintain proper spacing and keep the field clean."
            }
        ]
    },

    // 25. Sugarcane
    {
        name: "Sugarcane",
        slug: "sugarcane",
        soilTypes: ["Black Soil", "Alluvial Soil", "Clay Loam Soil"],
        diseases: [
            {
                name: "Red Rot",
                symptoms: "Internal stem tissues become red with white patches and may produce an unpleasant smell.",
                prevention: "Use healthy disease-free setts, grow resistant varieties and remove infected clumps."
            },
            {
                name: "Smut",
                symptoms: "A black whip-like structure develops from the growing point.",
                prevention: "Use healthy planting material, grow resistant varieties and remove infected plants."
            },
            {
                name: "Wilt",
                symptoms: "Leaves dry, stalks lose weight and internal tissues become discoloured.",
                prevention: "Use healthy setts, maintain proper field drainage and remove infected clumps."
            }
        ]
    },

    // 26. Bengal Gram
    {
        name: "Bengal Gram",
        slug: "bengal-gram",
        soilTypes: ["Black Soil", "Sandy Loam Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Fusarium Wilt",
                symptoms: "Yellowing and wilting of plants, followed by drying.",
                prevention: "Use resistant varieties, healthy seeds and practise crop rotation."
            },
            {
                name: "Ascochyta Blight",
                symptoms: "Brown circular spots with dark margins on leaves, stems and pods.",
                prevention: "Use healthy seeds, remove infected residues and practise crop rotation."
            },
            {
                name: "Dry Root Rot",
                symptoms: "Plants suddenly wilt and roots become dry and brittle.",
                prevention: "Maintain suitable soil moisture, use healthy seeds and practise crop rotation."
            }
        ]
    },

    // 27. Cowpea
    {
        name: "Cowpea",
        slug: "cowpea",
        soilTypes: ["Sandy Loam Soil", "Red Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Cercospora Leaf Spot",
                symptoms: "Brown or reddish spots on leaves.",
                prevention: "Use healthy seeds, remove infected residues and maintain field sanitation."
            },
            {
                name: "Powdery Mildew",
                symptoms: "White powdery growth on leaves and stems.",
                prevention: "Maintain proper spacing, grow resistant varieties and remove infected leaves."
            },
            {
                name: "Bacterial Blight",
                symptoms: "Water-soaked spots on leaves that become brown and dry.",
                prevention: "Use healthy seeds, avoid working in wet fields and remove infected plant debris."
            }
        ]
    },

    // 28. Bottle Gourd
    {
        name: "Bottle Gourd",
        slug: "bottle-gourd",
        soilTypes: ["Sandy Loam Soil", "Alluvial Soil", "Rich Organic Soil"],
        diseases: [
            {
                name: "Powdery Mildew",
                symptoms: "White powdery patches on leaves and stems.",
                prevention: "Maintain good air circulation, remove infected leaves and avoid overcrowding."
            },
            {
                name: "Downy Mildew",
                symptoms: "Yellow angular spots on leaves with greyish growth underneath.",
                prevention: "Avoid prolonged leaf wetness, maintain spacing and remove infected plant parts."
            },
            {
                name: "Anthracnose",
                symptoms: "Dark sunken spots on leaves, stems and fruits.",
                prevention: "Use healthy seeds, practise crop rotation and remove infected fruits."
            }
        ]
    },

    // 29. Bitter Gourd
    {
        name: "Bitter Gourd",
        slug: "bitter-gourd",
        soilTypes: ["Sandy Loam Soil", "Red Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Powdery Mildew",
                symptoms: "White powder-like patches appear on leaves.",
                prevention: "Maintain proper spacing, remove infected leaves and grow suitable resistant varieties."
            },
            {
                name: "Downy Mildew",
                symptoms: "Yellow angular leaf spots and grey fungal growth on the underside.",
                prevention: "Improve air circulation, avoid overhead irrigation and remove infected leaves."
            },
            {
                name: "Anthracnose",
                symptoms: "Dark sunken lesions on fruits and brown spots on leaves.",
                prevention: "Use healthy seeds, remove infected fruits and practise crop rotation."
            }
        ]
    },

    // 30. Mango
    {
        name: "Mango",
        slug: "mango",
        soilTypes: ["Red Soil", "Alluvial Soil", "Well-drained Loamy Soil"],
        diseases: [
            {
                name: "Anthracnose",
                symptoms: "Dark spots on leaves, flowers and fruits; fruits may develop sunken lesions.",
                prevention: "Prune affected branches, maintain orchard sanitation and remove infected fruits."
            },
            {
                name: "Powdery Mildew",
                symptoms: "White powdery growth on flowers, young fruits and leaves.",
                prevention: "Maintain orchard ventilation, remove infected plant parts and monitor flowering stages."
            },
            {
                name: "Dieback",
                symptoms: "Branch tips dry gradually and leaves turn brown before falling.",
                prevention: "Prune affected branches well below damaged areas and maintain orchard hygiene."
            }
        ]
    }

];

async function seedCropInfo() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from the .env file.");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected successfully.");

        const operations = cropData.map((crop) => ({
            updateOne: {
                filter: { slug: crop.slug },
                update: {
                    $set: crop
                },
                upsert: true
            }
        }));

        const result = await CropInfo.bulkWrite(operations);

        console.log("\nCrop information saved successfully.");
        console.log("Total crop profiles:", cropData.length);
        console.log("Inserted:", result.upsertedCount);
        console.log("Updated:", result.modifiedCount);

        const totalCount = await CropInfo.countDocuments();

        console.log("Total crop profiles in MongoDB:", totalCount);

    } catch (error) {
        console.error("Error saving crop information:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
}

seedCropInfo();