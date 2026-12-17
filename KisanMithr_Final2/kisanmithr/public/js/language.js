
const translations = {
    en: {
        home: "Home",
        about: "About",
        contact: "Contact",
        welcome: "Welcome to Kisan Mithr",
        dashboard: "Farmer Dashboard",
        schemes: "Government Schemes",
        cropCalculator: "Crop Calculator",
        marketPrices: "Market Prices",
        marketplace: "Agricultural Marketplace",
        vehicleRental: "Vehicle Rental",
        labour: "Labour Services",
        coolies: "Coolies Services",
        weather: "7-Day Weather",
        plantDisease: "Plant Disease Assistance",
        storage: "Storage Facilities"
    },

    te: {
        home: "హోమ్",
        about: "మా గురించి",
        contact: "సంప్రదించండి",
        welcome: "కిసాన్ మిత్రకు స్వాగతం",
        dashboard: "రైతు డాష్‌బోర్డ్",
        schemes: "ప్రభుత్వ పథకాలు",
        cropCalculator: "పంట లెక్కింపు",
        marketPrices: "మార్కెట్ ధరలు",
        marketplace: "వ్యవసాయ మార్కెట్",
        vehicleRental: "వాహనాల అద్దె",
        labour: "కూలీ సేవలు",
        coolies: "వ్యవసాయ పనివారి సేవలు",
        weather: "7 రోజుల వాతావరణం",
        plantDisease: "మొక్కల వ్యాధుల సహాయం",
        storage: "నిల్వ సౌకర్యాలు"
    },

    hi: {
        home: "होम",
        about: "हमारे बारे में",
        contact: "संपर्क करें",
        welcome: "किसान मित्र में आपका स्वागत है",
        dashboard: "किसान डैशबोर्ड",
        schemes: "सरकारी योजनाएँ",
        cropCalculator: "फसल कैलकुलेटर",
        marketPrices: "बाजार की कीमतें",
        marketplace: "कृषि बाज़ार",
        vehicleRental: "वाहन किराया",
        labour: "श्रमिक सेवाएँ",
        coolies: "कृषि मजदूर सेवाएँ",
        weather: "7 दिनों का मौसम",
        plantDisease: "पौधों की बीमारी में सहायता",
        storage: "भंडारण सुविधाएँ"
    }
};

function applyLanguage(language) {
    const dictionary = translations[language] || translations.en;

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;

        if (dictionary[key]) {
            element.textContent = dictionary[key];
        }
    });

    document.documentElement.lang =
        language === "te" ? "te-IN" :
        language === "hi" ? "hi-IN" : "en-IN";

    localStorage.setItem("kisanMithrLanguage", language);
}

document.addEventListener("DOMContentLoaded", () => {
    const selector = document.getElementById("languageSelect");
    const savedLanguage =
        localStorage.getItem("kisanMithrLanguage") || "en";

    if (selector) {
        selector.value = savedLanguage;
        applyLanguage(savedLanguage);

        selector.addEventListener("change", () => {
            applyLanguage(selector.value);
        });
    } else {
        applyLanguage(savedLanguage);
    }
});
