
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User } = require("./models");

async function createAdmins() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from .env");
        }

        const admins = [1, 2, 3].map(number => ({
            name: process.env[`ADMIN_${number}_NAME`],
            phone: process.env[`ADMIN_${number}_PHONE`],
            password: process.env[`ADMIN_${number}_PASSWORD`]
        }));

        for (const admin of admins) {
            if (
                !admin.name ||
                !/^[6-9]\d{9}$/.test(admin.phone || "") ||
                !admin.password ||
                Buffer.byteLength(admin.password, "utf8") < 8 ||
                Buffer.byteLength(admin.password, "utf8") > 72
            ) {
                throw new Error(
                    "Check all three admin names, phone numbers and passwords in .env. Passwords must be 8–72 bytes."
                );
            }
        }

        const phones = admins.map(admin => admin.phone);

        if (new Set(phones).size !== 3) {
            throw new Error("All three admin phone numbers must be different.");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        // Prevent accidentally creating more than three admins.
        const existingAdmins = await User.find({ role: "admin" });

        const unexpectedAdmins = existingAdmins.filter(
            user => !phones.includes(user.phone)
        );

        if (unexpectedAdmins.length > 0) {
            throw new Error(
                "Other admin accounts already exist. Review them before continuing."
            );
        }

        for (const admin of admins) {
            const passwordHash = await bcrypt.hash(admin.password, 12);

            await User.findOneAndUpdate(
                { phone: admin.phone },
                {
                    $set: {
                        name: admin.name,
                        phone: admin.phone,
                        passwordHash,
                        role: "admin"
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );

            console.log(`Admin account configured: ${admin.phone}`);
        }

        const adminCount = await User.countDocuments({ role: "admin" });

        if (adminCount !== 3) {
            throw new Error(`Expected 3 admins, found ${adminCount}.`);
        }

        console.log("All three admin accounts are ready!");

    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

createAdmins();
