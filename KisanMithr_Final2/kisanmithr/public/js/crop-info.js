const cropList = document.getElementById("cropList");
const cropSearch = document.getElementById("cropSearch");
const cropDetails = document.getElementById("cropDetails");

const cropName = document.getElementById("cropName");
const soilList = document.getElementById("soilList");
const diseaseList = document.getElementById("diseaseList");
const message = document.getElementById("message");

let allCrops = [];

// Fetch all crop names
async function loadCrops() {
    try {
        message.textContent = "";
        cropList.textContent = "Loading crops...";

        const response = await fetch("/api/crop-info");

        if (!response.ok) {
            throw new Error("Unable to load crop names.");
        }

        const data = await response.json();

        allCrops = data.crops || [];

        displayCrops(allCrops);

    } catch (error) {
        console.error("Crop loading error:", error);

        cropList.textContent = "";
        message.textContent = error.message;
    }
}

// Display crop buttons
function displayCrops(crops) {
    cropList.innerHTML = "";

    if (crops.length === 0) {
        cropList.textContent = "No crops found.";
        return;
    }

    crops.forEach(crop => {
        const button = document.createElement("button");

        button.className = "crop-button";
        button.textContent = crop.name;

        button.addEventListener("click", () => {
            loadCropDetails(crop.slug);
        });

        cropList.appendChild(button);
    });
}

// Search crops
cropSearch.addEventListener("input", function () {
    const searchValue = this.value.toLowerCase().trim();

    const filteredCrops = allCrops.filter(crop =>
        crop.name.toLowerCase().includes(searchValue)
    );

    displayCrops(filteredCrops);
});

// Fetch individual crop information
async function loadCropDetails(slug) {
    try {
        message.textContent = "";
        cropDetails.hidden = true;

        const response = await fetch(
            `/api/crop-info/${encodeURIComponent(slug)}`
        );

        if (!response.ok) {
            throw new Error("Unable to load crop information.");
        }

        const data = await response.json();

        displayCropDetails(data.crop);

    } catch (error) {
        console.error("Crop details error:", error);
        message.textContent = error.message;
    }
}

// Display crop details
function displayCropDetails(crop) {

    cropName.textContent = crop.name;

    soilList.innerHTML = "";
    diseaseList.innerHTML = "";

    // Display soil types
    crop.soilTypes.forEach(soil => {
        const li = document.createElement("li");
        li.textContent = soil;

        soilList.appendChild(li);
    });

    // Display diseases, symptoms and prevention
    crop.diseases.forEach(disease => {

        const card = document.createElement("div");
        card.className = "disease-card";

        const name = document.createElement("h4");
        name.textContent = disease.name;

        const symptoms = document.createElement("p");
        symptoms.textContent = "Symptoms: " + disease.symptoms;

        const prevention = document.createElement("p");
        prevention.textContent = "Prevention: " + disease.prevention;

        card.appendChild(name);
        card.appendChild(symptoms);
        card.appendChild(prevention);

        diseaseList.appendChild(card);
    });

    cropDetails.hidden = false;

    cropDetails.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Start loading crops
loadCrops();