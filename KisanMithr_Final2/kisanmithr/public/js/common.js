
/* =====================================================
   KISAN MITHR - COMMON JAVASCRIPT
   English Only
   Shared Features:
   Header, Footer, Voice, GPS, Auth, API
===================================================== */


/* =====================================================
   1. AUTHENTICATION
===================================================== */

const session = {
    get token() {
        return sessionStorage.getItem("token");
    },

    get user() {
        try {
            return JSON.parse(sessionStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    }
};

function requireLogin() {
    if (!session.token || !session.user) {
        location.replace("/index.html");
        throw new Error("Not logged in");
    }

    return session.user;
}

// Clear only this tab's session. Other tabs keep their own login and role.
function logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("kisanMithrToken");
    sessionStorage.removeItem("kisanMithrPhone");
    location.replace("/index.html");
}


/* =====================================================
   2. API HELPER
===================================================== */

async function api(path, method = "GET", body = null) {

    const headers = {};

    if (session.token) {
        headers.Authorization = `Bearer ${session.token}`;
    }

    if (body !== null) {
        headers["Content-Type"] = "application/json";
    }

    const apiPath = path.startsWith("/api/")
        ? path
        : "/api" + (path.startsWith("/") ? path : "/" + path);

    const response = await fetch(apiPath, {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined
    });

    let data = {};

    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (response.status === 401 && session.token) {
        logout();
        throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
        throw new Error(
            data.error || data.message || "Something went wrong"
        );
    }

    return data;
}


/* =====================================================
   3. PHONE VALIDATION
===================================================== */

function validPhones(phone1, phone2) {

    const phonePattern = /^[6-9]\d{9}$/;

    return (
        phonePattern.test(String(phone1 || "").trim()) &&
        phonePattern.test(String(phone2 || "").trim()) &&
        String(phone1).trim() !== String(phone2).trim()
    );
}


/* =====================================================
   4. TEXT TO SPEECH - ENGLISH ONLY
===================================================== */

function speakText(text) {

    if (!("speechSynthesis" in window)) {
        alert("Speech is not supported in this browser.");
        return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";

    window.speechSynthesis.speak(utterance);
}

function stopSpeech() {

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}

// Compatibility for Labour JavaScript
function speak(text) {
    speakText(text);
}


/* =====================================================
   5. VOICE INPUT - ENGLISH ONLY
===================================================== */

function startVoiceInput(inputId) {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onresult = event => {

        const result = event.results[0][0].transcript;
        const input = document.getElementById(inputId);

        if (input) {
            input.value = result;
            input.dispatchEvent(new Event("input"));
        }
    };

    recognition.onerror = () => {
        alert("Voice recognition failed. Please try again.");
    };

    recognition.start();
}

// Compatibility for Labour JavaScript
function listen(callback) {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;

    recognition.onresult = event => {
        callback(event.results[0][0].transcript);
    };

    recognition.onerror = () => {
        alert("Voice recognition failed. Please try again.");
    };

    recognition.start();
}


/* =====================================================
   6. GPS LOCATION
===================================================== */

function getCurrentLocation() {

    return new Promise((resolve, reject) => {

        if (!navigator.geolocation) {
            reject(new Error("Geolocation is not supported."));
            return;
        }

        navigator.geolocation.getCurrentPosition(

            position => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });
            },

            error => {
                reject(error);
            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    });
}


/* =====================================================
   7. REVERSE GEOCODING
===================================================== */

async function getLocationName(latitude, longitude) {

    const url =
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=en`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to get location name.");
    }

    const data = await response.json();

    return data.display_name || "Unknown location";
}


/* =====================================================
   8. COMMON HELPERS
===================================================== */

function esc(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


/* =====================================================
   9. HEADER AND FOOTER
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");

    const currentYear = new Date().getFullYear();

    if (header) {

        header.innerHTML = `

            <header class="site-header">

                <div class="header-container">

                    <a href="/dashboard.html" class="logo">
                        🌾 Kisan Mithr
                    </a>

                    <nav class="main-nav">

                        <a href="/dashboard.html">Home</a>
                        <a href="/about.html">About</a>
                        <a href="/contact.html">Contact</a>

                    </nav>

                    <div class="header-actions">

                        <button id="listenButton" type="button">
                            🔊 Listen
                        </button>

                        <button id="stopButton" type="button">
                            ⏹ Stop
                        </button>

                        ${session.token ? `
                            <button id="logoutButton" type="button">
                                🚪 Logout
                            </button>
                        ` : ""}

                    </div>

                </div>

            </header>
        `;
    }

    if (footer) {

        footer.innerHTML = `

            <footer class="site-footer">

                <p>
                    © ${currentYear} Kisan Mithr.
                    All Rights Reserved.
                </p>

                <p>
                    Empowering Farmers Through Technology 🌱
                </p>

            </footer>
        `;
    }

    const logoutButton =
        document.getElementById("logoutButton");

    if (logoutButton) {
        logoutButton.addEventListener("click", logout);
    }

    const listenButton =
        document.getElementById("listenButton");

    if (listenButton) {

        listenButton.addEventListener("click", () => {

            const mainContent =
                document.querySelector("main");

            const text = mainContent
                ? mainContent.innerText
                : document.body.innerText;

            speakText(text);
        });
    }

    const stopButton =
        document.getElementById("stopButton");

    if (stopButton) {
        stopButton.addEventListener("click", stopSpeech);
    }

});
