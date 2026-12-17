
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const bcrypt = require("bcryptjs");
const path = require("path");

const { User } = require("./models");
const GovernmentScheme = require("./models/GovernmentScheme");
const ContactMessage = require("./models/ContactMessage");
const labourRoutes = require("./routes/labour");
const marketPriceRoutes = require("./routes/marketPrices");
const cropInfoRoutes = require("./routes/cropInfo");
const vehicleRentalRoutes = require("./routes/vehicleRental");

const app = express();

const PORT = process.env.PORT || 3000;

// ==========================================
// SECURITY
// ==========================================

app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                ...helmet.contentSecurityPolicy.getDefaultDirectives(),

                "default-src": ["'self'"],

                "script-src": ["'self'", "'unsafe-inline'"],

                "style-src": [
                    "'self'",
                    "'unsafe-inline'",
                    "https://fonts.googleapis.com"
                ],

                "font-src": [
                    "'self'",
                    "https://fonts.gstatic.com",
                    "data:"
                ],

                "img-src": [
                    "'self'",
                    "data:",
                    "https://images.unsplash.com",
                    "https://plus.unsplash.com",
                    "https://placehold.co"
                ],

                "connect-src": [
                    "'self'",
                    "https://api.open-meteo.com",
                    "https://geocoding-api.open-meteo.com",
                    "https://nominatim.openstreetmap.org"
                ]
            }
        }
    })
);

// Allow this site to use the browser location (GPS)
app.use((req, res, next) => {
    res.setHeader("Permissions-Policy", "geolocation=(self)");
    next();
});

app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(phone);

function getJwtSecret() {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "JWT_SECRET must contain at least 32 characters."
        );
    }

    return secret;
}

// ==========================================
// ADMIN CREDENTIALS FROM .ENV
// ==========================================

function getAdminCredentials() {
    const admins = [];

    for (let i = 1; i <= 3; i++) {
        const name = process.env[`ADMIN_${i}_NAME`];

        const phone = String(
            process.env[`ADMIN_${i}_PHONE`] || ""
        ).replace(/\D/g, "").slice(-10);

        const password = process.env[`ADMIN_${i}_PASSWORD`];

        if (name && phone && password) {
            admins.push({
                name,
                phone,
                password
            });
        }
    }

    return admins;
}

// ==========================================
// CREATE NORMAL USER TOKEN
// ==========================================

function createToken(user) {
    return jwt.sign(
        {
            id: user._id.toString(),
            userId: user._id.toString(),
            phone: user.phone,
            role: user.role
        },
        getJwtSecret(),
        {
            expiresIn: "2h"
        }
    );
}

// ==========================================
// SAFE USER RESPONSE
// ==========================================

function safeUser(user) {
    return {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        language: user.language
    };
}

// ==========================================
// DATABASE CHECK
// ==========================================

function databaseReady(res) {
    if (mongoose.connection.readyState !== 1) {
        res.status(503).json({
            success: false,
            message: "Database is not connected. Please try again."
        });

        return false;
    }

    return true;
}

// ==========================================
// VERIFY USER / ADMIN AUTHENTICATION
// ==========================================

async function requireAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization || "";

        const token = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7)
            : "";

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const decoded = jwt.verify(token, getJwtSecret());

        // ADMIN AUTHENTICATION FROM .ENV
        if (decoded.role === "admin") {

            const admin = getAdminCredentials().find(
                item => item.phone === decoded.phone
            );

            if (
                !admin ||
                !mongoose.isValidObjectId(decoded.id)
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid admin session."
                });
            }

            req.user = {
                _id: new mongoose.Types.ObjectId(decoded.id),
                name: admin.name,
                phone: admin.phone,
                role: "admin",
                language: "en"
            };

            return next();
        }

        // NORMAL USER AUTHENTICATION FROM MONGODB

        const user = await User.findById(
            decoded.id || decoded.userId
        ).select("_id name phone role language");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired session. Please log in again."
        });
    }
}

// ==========================================
// CHECK ADMIN PERMISSION
// ==========================================

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin permission required."
        });
    }

    next();
}

// ==========================================
// MONGODB CONNECTION
// ==========================================

if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI)
        .then(() => {
            console.log("MongoDB connected successfully");
        })
        .catch((error) => {
            console.error(
                "MongoDB connection error:",
                error.message
            );
        });
} else {
    console.log("MongoDB URI is not configured.");
}

// ==========================================
// REGISTER NEW USER
// ==========================================

app.post(
    ["/auth/register", "/api/auth/register"],
    async (req, res) => {
        try {
            if (!databaseReady(res)) return;

            const name = String(req.body.name || "").trim();

            const phone = String(req.body.phone || "")
                .replace(/\D/g, "")
                .slice(-10);

            const password = String(req.body.password || "");

            const role = req.body.role || "farmer";

            const language = req.body.language || "en";

            if (!name || name.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid name."
                });
            }

            if (!isValidPhone(phone)) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid 10-digit mobile number."
                });
            }

            if (password.length < 6 || password.length > 128) {
                return res.status(400).json({
                    success: false,
                    message: "Password must contain 6 to 128 characters."
                });
            }

            if (!["farmer", "labour", "public"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user role."
                });
            }

            const existingUser = await User.findOne({ phone });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "This mobile number is already registered. Please log in."
                });
            }

            const passwordHash = await bcrypt.hash(password, 12);

            const newUser = await User.create({
                name,
                phone,
                passwordHash,
                role,
                language
            });

            const token = createToken(newUser);

            return res.status(201).json({
                success: true,
                message: "Account created successfully!",
                token,
                user: safeUser(newUser)
            });

        } catch (error) {
            console.error("Registration error:", error);

            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "Mobile number already registered."
                });
            }

            return res.status(500).json({
                success: false,
                message: "Unable to create account. Please try again."
            });
        }
    }
);

// ==========================================
// LOGIN EXISTING USER / ADMIN
// ==========================================

app.post(
    ["/auth/login", "/api/auth/login"],
    async (req, res) => {
        try {
            const phone = String(req.body.phone || "")
                .replace(/\D/g, "")
                .slice(-10);

            const password = String(req.body.password || "");

            if (!isValidPhone(phone)) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid mobile number."
                });
            }

            if (!password) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter your password."
                });
            }

            // ==================================
            // 1. ADMIN LOGIN FROM .ENV
            // ==================================

            const admin = getAdminCredentials().find(
                item =>
                    item.phone === phone &&
                    item.password === password
            );

            if (admin) {
                const adminId = new mongoose.Types.ObjectId();

                const adminUser = {
                    _id: adminId,
                    name: admin.name,
                    phone: admin.phone,
                    role: "admin",
                    language: "en"
                };

                const token = jwt.sign(
                    {
                        id: adminId.toString(),
                        phone: admin.phone,
                        name: admin.name,
                        role: "admin"
                    },
                    getJwtSecret(),
                    {
                        expiresIn: "2h"
                    }
                );

                console.log("Admin login successful:", admin.phone);

                return res.json({
                    success: true,
                    message: "Admin login successful!",
                    token,
                    user: safeUser(adminUser)
                });
            }

            // ==================================
            // 2. NORMAL USER LOGIN FROM MONGODB
            // ==================================

            if (!databaseReady(res)) return;

            const user = await User.findOne({ phone });

            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "Account not found. Please create an account."
                });
            }

            if (!user.passwordHash) {
                return res.status(401).json({
                    success: false,
                    message: "Password is not set for this account."
                });
            }

            const passwordMatch = await bcrypt.compare(
                password,
                user.passwordHash
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Incorrect password. Please try again."
                });
            }

            const token = createToken(user);

            return res.json({
                success: true,
                message: "Login successful!",
                token,
                user: safeUser(user)
            });

        } catch (error) {
            console.error("Login error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to login. Please try again."
            });
        }
    }
);

// ==========================================
// VERIFY JWT TOKEN
// ==========================================

app.get(
    ["/auth/me", "/api/auth/me"],
    (req, res) => {
        try {
            const authHeader = req.headers.authorization || "";

            const token = authHeader.startsWith("Bearer ")
                ? authHeader.slice(7)
                : "";

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required."
                });
            }

            const decoded = jwt.verify(token, getJwtSecret());

            return res.json({
                success: true,
                user: {
                    id: decoded.id || decoded.userId,
                    name: decoded.name || null,
                    phone: decoded.phone,
                    role: decoded.role
                }
            });

        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired session. Please log in again."
            });
        }
    }
);

// ==========================================
// LABOUR FEATURE ROUTES
// ==========================================

app.use("/api/labour", labourRoutes);
app.use("/api/vehicle-rental", vehicleRentalRoutes);

// MARKET PRICES
app.use("/api/market-prices", marketPriceRoutes);
app.use("/api/crop-info", cropInfoRoutes);

// ==========================================
// GOVERNMENT SCHEMES
// ==========================================

// PUBLIC: Everyone can view published schemes

app.get("/api/schemes", async (req, res) => {
    try {
        if (!databaseReady(res)) return;

        const schemes = await GovernmentScheme.find({
            published: true
        }).sort({ createdAt: -1 });

        return res.json({
            success: true,
            schemes
        });

    } catch (error) {
        console.error("Fetch schemes error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load government schemes."
        });
    }
});

// ==========================================
// ADMIN: ADD NEW SCHEME
// ==========================================

app.post(
    "/api/admin/schemes",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {
            if (!databaseReady(res)) return;

            const {
                title,
                description,
                eligibility,
                benefits,
                documents,
                applicationProcess,
                applicationUrl,
                department,
                published
            } = req.body;

            if (
                typeof title !== "string" ||
                !title.trim() ||
                typeof description !== "string" ||
                !description.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Scheme title and description are required."
                });
            }

            const scheme = await GovernmentScheme.create({
                title: title.trim(),
                description: description.trim(),
                eligibility,
                benefits,
                documents,
                applicationProcess,
                applicationUrl,
                department,
                published: published !== false,
                createdBy: req.user._id,
                updatedBy: req.user._id
            });

            return res.status(201).json({
                success: true,
                message: "Government scheme added successfully.",
                scheme
            });

        } catch (error) {
            console.error("Add scheme error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to add scheme."
            });
        }
    }
);

// ==========================================
// ADMIN: UPDATE EXISTING SCHEME
// ==========================================

app.put(
    "/api/admin/schemes/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {
            if (!databaseReady(res)) return;

            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid scheme ID."
                });
            }

            const allowedFields = [
                "title",
                "description",
                "eligibility",
                "benefits",
                "documents",
                "applicationProcess",
                "applicationUrl",
                "department",
                "published"
            ];

            const updates = {};

            for (const field of allowedFields) {
                if (req.body[field] !== undefined) {
                    updates[field] = req.body[field];
                }
            }

            if (
                updates.title !== undefined &&
                (typeof updates.title !== "string" || !updates.title.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A valid scheme title is required."
                });
            }

            if (
                updates.description !== undefined &&
                (typeof updates.description !== "string" ||
                    !updates.description.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A valid description is required."
                });
            }

            if (updates.title) {
                updates.title = updates.title.trim();
            }

            if (updates.description) {
                updates.description = updates.description.trim();
            }

            updates.updatedBy = req.user._id;

            const scheme = await GovernmentScheme.findByIdAndUpdate(
                id,
                updates,
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!scheme) {
                return res.status(404).json({
                    success: false,
                    message: "Scheme not found."
                });
            }

            return res.json({
                success: true,
                message: "Scheme updated successfully.",
                scheme
            });

        } catch (error) {
            console.error("Update scheme error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to update scheme."
            });
        }
    }
);

// ==========================================
// ADMIN: DELETE SCHEME
// ==========================================

app.delete(
    "/api/admin/schemes/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {
            if (!databaseReady(res)) return;

            const { id } = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid scheme ID."
                });
            }

            const scheme = await GovernmentScheme.findByIdAndDelete(id);

            if (!scheme) {
                return res.status(404).json({
                    success: false,
                    message: "Scheme not found."
                });
            }

            return res.json({
                success: true,
                message: "Scheme deleted successfully."
            });

        } catch (error) {
            console.error("Delete scheme error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to delete scheme."
            });
        }
    }
);

// ==========================================
// CONTACT FORM
// ==========================================

app.post("/api/contact", async (req, res) => {
    try {
        const {
            name,
            phone,
            email,
            subject,
            message
        } = req.body;

        if (
            !name?.trim() ||
            !email?.trim() ||
            !subject?.trim() ||
            !message?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please complete all required fields."
            });
        }

        if (phone && !/^[6-9]\d{9}$/.test(String(phone).trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number, or leave it blank."
            });
        }

        if (!databaseReady(res)) return;

        const savedMessage = await ContactMessage.create({
            name,
            phone,
            email,
            subject,
            message
        });

        return res.status(201).json({
            success: true,
            message: "Your request has been submitted successfully.",
            id: savedMessage._id
        });

    } catch (error) {
        console.error("Contact form error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to submit your request. Please try again."
        });
    }
});

// ==========================================
// WEBSITE FALLBACK
// ==========================================

app.get("*", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log(
        `Kisan Mithr running at http://localhost:${PORT}`
    );
});
