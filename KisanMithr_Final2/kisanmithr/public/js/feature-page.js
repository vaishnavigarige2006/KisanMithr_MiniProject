
const featureDetails = {
    "crop-calculator": {
        icon: "🧮",
        title: "Crop Calculator",
        subtitle: "Plan your cultivation expenses before starting your crop.",
        description: "Estimate cultivation requirements and expenses based on land area, crop selection, soil, season and irrigation.",
        sections: [
            "Land area and measurement unit",
            "Crop and season selection",
            "Seed requirements and cost",
            "Fertilizer and water estimates",
            "Labour and machinery expenses",
            "Expected yield, revenue and profit or loss",
            "Previous calculation history"
        ],
        status: "Calculation module"
    },

    "market-prices": {
        icon: "📈",
        title: "Market Prices",
        subtitle: "Understand crop prices before taking your produce to market.",
        description: "Check available market prices for agricultural commodities and compare rates across markets.",
        sections: [
            "Crop selection",
            "Market and location selection",
            "Minimum, maximum and modal prices",
            "Market-wise price comparison",
            "Price trends"
        ],
        status: "Market information module"
    },

    "marketplace": {
        icon: "🛒",
        title: "Farm Marketplace",
        subtitle: "Explore products and agricultural essentials.",
        description: "Discover agricultural products with photographs, descriptions, prices and seller information.",
        sections: [
            "Seeds and seedlings",
            "Fertilizers and nutrients",
            "Farming tools and equipment",
            "Pesticides and crop-care products",
            "Product photographs and descriptions",
            "Seller contact information"
        ],
        status: "Product marketplace module"
    },

    "vehicle-rental": {
        icon: "🚜",
        title: "Vehicle Rental",
        subtitle: "Find agricultural vehicles and machinery for your farming needs.",
        description: "Explore available tractors, harvesters and other agricultural machinery for rent.",
        sections: [
            "Available vehicles",
            "Vehicle photographs and details",
            "Rental price",
            "Owner contact information",
            "Location and availability",
            "Booking request"
        ],
        status: "Vehicle rental module"
    },

    "labour": {
        icon: "👨‍🌾",
        title: "Labour Services",
        subtitle: "Connect farmers with agricultural workers.",
        description: "Farmers can post work requirements and workers can find suitable agricultural work.",
        sections: [
            "Post a labour requirement",
            "Type of agricultural work",
            "Number of workers required",
            "Work date and location",
            "Expected payment",
            "Worker applications and requests"
        ],
        status: "Labour services module"
    },

    "coolies": {
        icon: "🤝",
        title: "Coolies Services",
        subtitle: "Find daily-wage work opportunities and available workers.",
        description: "A dedicated service for daily-wage agricultural work requirements and coolie availability.",
        sections: [
            "Post daily-wage work",
            "Work category and duration",
            "Daily wage details",
            "Location and availability",
            "Worker registration",
            "Work requests"
        ],
        status: "Coolies services module"
    },

    "weather": {
        icon: "🌦️",
        title: "7-Day Weather",
        subtitle: "Plan farming activities with weather information.",
        description: "View local weather forecasts to help plan irrigation, sowing, spraying and harvesting.",
        sections: [
            "Current weather",
            "Seven-day forecast",
            "Temperature",
            "Rainfall probability",
            "Humidity and wind",
            "Location-based forecast"
        ],
        status: "Weather module"
    },

    "plant-disease": {
        icon: "🌿",
        title: "Plant Disease Assistance",
        subtitle: "Learn about crop symptoms and plant health.",
        description: "Explore crop disease information, common symptoms, prevention methods and guidance.",
        sections: [
            "Select a crop",
            "Upload a plant photograph",
            "Explore common disease symptoms",
            "Prevention recommendations",
            "Crop-care guidance"
        ],
        status: "Plant health module"
    },

    "storage": {
        icon: "🏬",
        title: "Storage Facilities",
        subtitle: "Explore facilities for storing agricultural produce.",
        description: "Find information about available warehouses, cold storage and other produce storage facilities.",
        sections: [
            "Storage facility details",
            "Facility photographs",
            "Location and contact details",
            "Storage capacity",
            "Available services",
            "Enquiry request"
        ],
        status: "Storage module"
    }
};

const container = document.getElementById("featureContent");

if (container) {

    const key = container.dataset.feature;

    // Government Schemes: Load live data from MongoDB
    if (key === "schemes") {

        container.innerHTML = `
            <section class="feature-hero">
                <a href="/dashboard.html" class="back-link">
                    ← Back to Dashboard
                </a>

                <div class="feature-hero-content">
                    <span class="feature-large-icon">🏛️</span>
                    <span class="feature-status">Updated Government Information</span>
                    <h1>Government Schemes</h1>
                    <p>Discover government support and opportunities for farmers.</p>
                </div>
            </section>

            <section class="feature-detail">
                <h2>Available Government Schemes</h2>
                <p>Explore schemes, eligibility, benefits and application details.</p>

                <div id="governmentSchemeList">
                    <p>Loading government schemes...</p>
                </div>
            </section>
        `;

        loadGovernmentSchemes();
    }

    // Other feature pages retain their existing descriptions
    else {

        const feature = featureDetails[key];

        if (!feature) {
            container.innerHTML = `
                <section class="feature-not-found">
                    <h1>Feature not found</h1>
                    <a href="/dashboard.html">Return to dashboard</a>
                </section>
            `;
        } else {

            container.innerHTML = `
                <section class="feature-hero">
                    <a href="/dashboard.html" class="back-link">
                        ← Back to Dashboard
                    </a>

                    <div class="feature-hero-content">
                        <span class="feature-large-icon">${feature.icon}</span>
                        <span class="feature-status">${feature.status}</span>
                        <h1>${feature.title}</h1>
                        <p>${feature.subtitle}</p>
                    </div>
                </section>

                <section class="feature-detail">
                    <h2>About this service</h2>
                    <p>${feature.description}</p>

                    <h2>What you can do</h2>

                    <div class="feature-options">
                        ${feature.sections.map((item, index) => `
                            <article class="option-card">
                                <span>${String(index + 1).padStart(2, "0")}</span>
                                <p>${item}</p>
                            </article>
                        `).join("")}
                    </div>

                    <div class="feature-coming">
                        <h3>More features coming soon!</h3>
                        <p>We will build the complete working functionality for this service next.</p>
                        <a href="/dashboard.html">Explore other services →</a>
                    </div>
                </section>
            `;
        }
    }
}


// =======================================
// LOAD GOVERNMENT SCHEMES FROM SERVER
// =======================================

async function loadGovernmentSchemes() {

    const list = document.getElementById("governmentSchemeList");

    if (!list) return;

    try {

        const data = await api("/schemes");

        const schemes = data.schemes || [];

        if (schemes.length === 0) {
            list.innerHTML = `
                <p class="empty-message">
                    No government schemes are currently available.
                    Please check again later.
                </p>
            `;
            return;
        }

        list.innerHTML = "";

        schemes.forEach(scheme => {

            const card = document.createElement("article");
            card.className = "scheme-card";

            const title = document.createElement("h3");
            title.textContent = scheme.title || "Government Scheme";

            const description = document.createElement("p");
            description.textContent = scheme.description || "";

            card.append(title, description);

            function addDetail(label, value) {
                if (!value) return;

                const paragraph = document.createElement("p");
                const strong = document.createElement("strong");

                strong.textContent = label + ": ";
                paragraph.append(strong, document.createTextNode(value));

                card.appendChild(paragraph);
            }

            addDetail("Department", scheme.department);
            addDetail("Eligibility", scheme.eligibility);
            addDetail("Benefits", scheme.benefits);
            addDetail("Required Documents", scheme.documents);
            addDetail("Application Process", scheme.applicationProcess);

            if (scheme.applicationUrl) {

                try {
                    const url = new URL(scheme.applicationUrl);

                    if (url.protocol === "https:" || url.protocol === "http:") {
                        const link = document.createElement("a");

                        link.href = url.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = "Apply / Visit Official Website";

                        card.appendChild(link);
                    }
                } catch (error) {
                    console.warn("Invalid scheme application URL");
                }
            }

            list.appendChild(card);
        });

    } catch (error) {

        console.error("Scheme loading error:", error);

        list.innerHTML = `
            <p class="empty-message">
                Unable to load government schemes.
                Please refresh the page and try again.
            </p>
        `;
    }
}
