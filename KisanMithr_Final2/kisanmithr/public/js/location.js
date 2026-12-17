
/* =====================================================
   KISAN MITHR - LOCATION SERVICES
   GPS + Full Address using Nominatim
===================================================== */

async function getAreaName(latitude, longitude) {
    try {
        const url =
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&accept-language=en`;

        const response = await fetch(url, {
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error("Unable to identify your location.");
        }

        const data = await response.json();
        const address = data.address || {};

        // Village / locality
        const village =
            address.village ||
            address.hamlet ||
            address.suburb ||
            address.neighbourhood ||
            address.town ||
            address.city ||
            address.municipality ||
            "Your Current Location";

        // Mandal / Sub-district
        const mandal =
            address.subdistrict ||
            address.mandal ||
            address.taluk ||
            address.tehsil ||
            address.county ||
            "";

        // District
        const district =
            address.state_district ||
            address.district ||
            "";

        // State and PIN
        const state = address.state || "";
        const postcode = address.postcode || "";
        const country = address.country || "India";

        // Build full address without duplicate names
        const parts = [
            village,
            mandal,
            district,
            state,
            postcode,
            country
        ].filter(Boolean);

        const uniqueParts = [...new Set(parts)];

        const fullAddress =
            data.display_name || uniqueParts.join(", ");

        return {
            village: village,
            address: fullAddress
        };

    } catch (error) {
        console.error("Reverse geocoding error:", error);

        return {
            village: "Your Current Location",
            address: "Address unavailable"
        };
    }
}


/* =====================================================
   SHARED LOCATION (all pages)
   - asks the browser for permission once
   - caches the result so every feature reuses it
===================================================== */

const KISAN_LOCATION_KEY = "kisanLocation";
const KISAN_LOCATION_TTL = 30 * 60 * 1000; // 30 minutes

function readCachedLocation() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(KISAN_LOCATION_KEY) || "null"
        );
        if (saved && Date.now() - saved.savedAt < KISAN_LOCATION_TTL) {
            return saved;
        }
    } catch (e) { /* ignore */ }
    return null;
}

function saveLocation(result) {
    try {
        localStorage.setItem(
            KISAN_LOCATION_KEY,
            JSON.stringify({ ...result, savedAt: Date.now() })
        );
    } catch (e) { /* ignore */ }
}

function requestPosition() {
    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error("Location is not supported by this browser."));
            return;
        }

        if (!window.isSecureContext) {
            reject(new Error(
                "Location needs a secure page. Open the site using http://localhost:3000 or HTTPS."
            ));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            resolve,
            error => {
                let message = "Unable to get your location. Please try again.";
                if (error.code === 1) {
                    message = "Location permission denied. Click the lock icon near the address bar and allow Location.";
                } else if (error.code === 2) {
                    message = "Your current location is unavailable. Please check GPS.";
                } else if (error.code === 3) {
                    message = "Location request timed out. Please try again.";
                }
                reject(new Error(message));
            },
            { enableHighAccuracy: true, timeout: 30000, maximumAge: 60000 }
        );
    });
}

// Use window.getLocation() everywhere. Pass true to force a fresh GPS reading.
window.getLocation = async function (forceFresh = false) {

    if (!forceFresh) {
        const cached = readCachedLocation();
        if (cached) return cached;
    }

    const position = await requestPosition();
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;
    const area = await getAreaName(latitude, longitude);

    const result = {
        lat: latitude,
        lng: longitude,
        latitude,
        longitude,
        village: area.village,
        address: area.address
    };

    saveLocation(result);

    // Share location with other website features
    document.dispatchEvent(
        new CustomEvent("kisanLocationReady", { detail: result })
    );

    return result;
};

/* =====================================================
   AUTO REQUEST ON EVERY PAGE + LOCATION BUTTONS
===================================================== */

document.addEventListener("DOMContentLoaded", async () => {

    // Ask for permission automatically (once per 30 minutes)
    // unless the user has blocked it in the browser.
    try {
        let state = "prompt";
        if (navigator.permissions && navigator.permissions.query) {
            state = (await navigator.permissions.query({ name: "geolocation" })).state;
        }
        if (state !== "denied") {
            window.getLocation().catch(error => console.warn(error.message));
        }
    } catch (e) { /* ignore */ }

    document.querySelectorAll("[data-get-location]")
        .forEach(button => {

            button.addEventListener("click", async () => {

                const originalText = button.textContent;

                button.disabled = true;
                button.textContent = "Getting location...";

                try {
                    const result = await window.getLocation(true);
                    const output = document.getElementById("locationResult");

                    if (output) {
                        output.textContent = result.address;
                    }

                } catch (error) {
                    alert(error.message);

                } finally {
                    button.disabled = false;
                    button.textContent = originalText;
                }
            });
        });
});
