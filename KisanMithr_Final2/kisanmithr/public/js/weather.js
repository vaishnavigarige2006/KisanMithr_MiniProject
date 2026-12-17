
document.addEventListener("DOMContentLoaded", () => {

    const locationName = document.getElementById("locationName");
    const locationStatus = document.getElementById("locationStatus");
    const locationInput = document.getElementById("locationInput");
    const searchBtn = document.getElementById("searchBtn");
    const detectBtn = document.getElementById("detectLocationBtn");
    const errorMessage = document.getElementById("errorMessage");

    const forecastContainer = document.getElementById("forecastContainer");
    const farmingAlerts = document.getElementById("farmingAlerts");

    const weatherTypes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "🌨️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Rain Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Severe Thunderstorm", "⛈️"]
    };

    function getWeather(code) {
        return weatherTypes[code] || ["Unknown", "🌡️"];
    }

    function showError(message) {
        errorMessage.textContent = message;
    }

    function clearError() {
        errorMessage.textContent = "";
    }

    function setLoading() {
        forecastContainer.textContent = "Loading forecast...";
        farmingAlerts.textContent = "Checking weather conditions...";
    }

    function formatDate(dateString) {
        return new Date(dateString + "T12:00:00")
            .toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short"
            });
    }

    // Search village or district using Open-Meteo Geocoding API
    async function searchLocation(place) {

        if (!place.trim()) {
            showError("Please enter a village, town or district.");
            return;
        }

        clearError();
        locationStatus.textContent = "Searching location...";

        try {
            const url =
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Location search failed.");
            }

            const data = await response.json();

            if (!data.results || data.results.length === 0) {
                throw new Error("Location not found. Try another village or district.");
            }

            const placeData = data.results[0];

            const name = [
                placeData.name,
                placeData.admin1,
                placeData.country
            ].filter(Boolean).join(", ");

            await loadWeather(
                placeData.latitude,
                placeData.longitude,
                name
            );

        } catch (error) {
            showError(error.message);
            locationStatus.textContent = "Please try another location.";
        }
    }

    // Get current weather and 7-day forecast
    async function loadWeather(latitude, longitude, placeName) {

        clearError();
        setLoading();

        locationName.textContent = placeName;
        locationStatus.textContent = "Fetching weather information...";

        try {

            const url =
                `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean&forecast_days=7&timezone=auto`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Unable to fetch weather data.");
            }

            const data = await response.json();

            if (!data.current || !data.daily) {
                throw new Error("Weather information is unavailable.");
            }

            displayCurrentWeather(data);
            displayForecast(data);
            displayFarmingAlerts(data);

            locationStatus.textContent =
                `7-day forecast • ${data.timezone || "Local time"}`;

        } catch (error) {
            showError(error.message);
            locationStatus.textContent = "Unable to load weather.";
            forecastContainer.textContent = "Forecast unavailable.";
        }
    }

    // Display current weather
    function displayCurrentWeather(data) {

        const current = data.current;
        const weather = getWeather(current.weather_code);

        document.getElementById("currentCondition").textContent =
            weather[0];

        document.getElementById("currentIcon").textContent =
            weather[1];

        document.getElementById("currentTemperature").textContent =
            `${Math.round(current.temperature_2m)}°C`;

        document.getElementById("currentDate").textContent =
            formatDate(current.time.slice(0, 10));

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;

        document.getElementById("windSpeed").textContent =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("rainChance").textContent =
            `${data.daily.precipitation_probability_max[0] ?? 0}%`;
    }

    // Display 7-day forecast
    function displayForecast(data) {

        const daily = data.daily;

        forecastContainer.innerHTML = "";

        daily.time.forEach((date, index) => {

            const weather = getWeather(daily.weather_code[index]);

            const card = document.createElement("div");

            card.className =
                index === 0 ? "forecast-card today" : "forecast-card";

            const heading = document.createElement("h3");
            heading.textContent =
                index === 0 ? "Today" : formatDate(date);

            const icon = document.createElement("div");
            icon.className = "forecast-icon";
            icon.textContent = weather[1];

            const condition = document.createElement("p");
            condition.className = "forecast-condition";
            condition.textContent = weather[0];

            const temperature = document.createElement("p");
            temperature.className = "forecast-temperature";
            temperature.textContent =
                `${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°C`;

            const rain = document.createElement("p");
            rain.className = "forecast-rain";
            rain.textContent =
                `🌧️ ${daily.precipitation_probability_max[index] ?? 0}% rain`;

            card.append(heading, icon, condition, temperature, rain);

            forecastContainer.appendChild(card);
        });
    }

    // Generate basic farming weather alerts
    function displayFarmingAlerts(data) {

        const daily = data.daily;

        farmingAlerts.innerHTML = "";

        const alerts = [];

        daily.time.forEach((date, index) => {

            const rain = daily.precipitation_probability_max[index] ?? 0;
            const maxTemp = daily.temperature_2m_max[index];
            const wind = daily.wind_speed_10m_max[index];
            const code = daily.weather_code[index];

            if (rain >= 70) {
                alerts.push({
                    title: `🌧️ Heavy rain possibility – ${formatDate(date)}`,
                    message: "Rain probability is high. Check drainage and consider protecting harvested crops."
                });
            }

            if (maxTemp >= 38) {
                alerts.push({
                    title: `🌡️ High temperature – ${formatDate(date)}`,
                    message: "High temperatures are expected. Monitor soil moisture and provide appropriate irrigation."
                });
            }

            if (wind >= 35) {
                alerts.push({
                    title: `💨 Strong winds – ${formatDate(date)}`,
                    message: "Strong winds are possible. Secure loose materials and support vulnerable plants."
                });
            }

            if ([95, 96, 99].includes(code)) {
                alerts.push({
                    title: `⛈️ Thunderstorm possibility – ${formatDate(date)}`,
                    message: "Thunderstorms are forecast. Avoid working in open fields during lightning."
                });
            }
        });

        if (alerts.length === 0) {
            const message = document.createElement("div");
            message.className = "no-alert";
            message.textContent =
                "✅ No major weather alerts detected in this forecast. Continue monitoring local conditions.";
            farmingAlerts.appendChild(message);
            return;
        }

        alerts.forEach(alert => {

            const card = document.createElement("div");
            card.className = "farming-alert";

            const title = document.createElement("strong");
            title.textContent = alert.title;

            const message = document.createElement("p");
            message.textContent = alert.message;

            card.append(title, message);
            farmingAlerts.appendChild(card);
        });
    }

    // Reverse geocoding: identify area using latitude and longitude
    async function getAreaName(latitude, longitude) {

        try {

            const url =
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=en`;

            const response = await fetch(url, {
                headers: {
                    "Accept": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Area lookup failed.");
            }

            const data = await response.json();
            const address = data.address || {};

            const area =
                address.village ||
                address.hamlet ||
                address.suburb ||
                address.town ||
                address.city ||
                address.municipality ||
                address.county ||
                "Unknown Area";

            const district =
                address.state_district ||
                address.county ||
                "";

            const state = address.state || "";

            return [area, district, state]
            .filter((value, index, array) =>
            value && array.indexOf(value) === index
             )
            .join(", ");

        } catch (error) {

            console.error("Area lookup error:", error);

            return "Your Current Location";
        }
    }

    // Detect user's location
    async function detectLocation(event) {

        clearError();

        // Use the shared location service (cached, one permission prompt)
        if (window.getLocation) {
            try {
                locationStatus.textContent = "Requesting location permission...";
                locationName.textContent = "Detecting your area...";
                const loc = await window.getLocation(!!(event && event.type === "click"));
                await loadWeather(loc.latitude, loc.longitude, loc.village);
            } catch (error) {
                locationStatus.textContent = "Location unavailable. Search for your village or district.";
                showError(error.message);
            }
            return;
        }

        if (!navigator.geolocation) {
            showError("Location detection is not supported by this browser. Search manually.");
            return;
        }

        locationStatus.textContent = "Requesting location permission...";
        locationName.textContent = "Detecting your area...";

        navigator.geolocation.getCurrentPosition(

            async (position) => {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                locationStatus.textContent = "Identifying your area...";

                const areaName = await getAreaName(latitude, longitude);

                await loadWeather(
                    latitude,
                    longitude,
                    areaName
                );
            },

            (error) => {

                console.error("Location error:", error);

                locationStatus.textContent =
                    "Location unavailable. Search for your village or district.";

                if (error.code === 1) {
                    showError("Location permission denied. Allow location access in browser settings.");
                } else if (error.code === 2) {
                    showError("Your location could not be determined. Please try again or search manually.");
                } else {
                    showError("Location request timed out. Please try again or search manually.");
                }
            },

           {
                enableHighAccuracy: true,
                timeout: 30000,
                maximumAge: 0
           }
        );
    }

    // Button events
    searchBtn.addEventListener("click", () => {
        searchLocation(locationInput.value);
    });

    locationInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            searchLocation(locationInput.value);
        }
    });

    detectBtn.addEventListener("click", detectLocation);

    // Automatically try location detection
    detectLocation();

});
