document.addEventListener("DOMContentLoaded", () => {

    const districtSelect = document.getElementById("districtSelect");
    const cropSelect = document.getElementById("cropSelect");
    const searchButton = document.getElementById("searchButton");

    const currentPrice = document.getElementById("currentPrice");
    const minPrice = document.getElementById("minPrice");
    const maxPrice = document.getElementById("maxPrice");

    const resultContainer = document.getElementById("resultContainer");
    const message = document.getElementById("message");

    // Telangana's 33 districts

    const districts = [
        "Adilabad",
        "Bhadradri Kothagudem",
        "Hanumakonda",
        "Hyderabad",
        "Jagtial",
        "Jangaon",
        "Jayashankar Bhupalpally",
        "Jogulamba Gadwal",
        "Kamareddy",
        "Karimnagar",
        "Khammam",
        "Kumuram Bheem Asifabad",
        "Mahabubabad",
        "Mahabubnagar",
        "Mancherial",
        "Medak",
        "Medchal-Malkajgiri",
        "Mulugu",
        "Nagarkurnool",
        "Nalgonda",
        "Narayanpet",
        "Nirmal",
        "Nizamabad",
        "Peddapalli",
        "Rajanna Sircilla",
        "Rangareddy",
        "Sangareddy",
        "Siddipet",
        "Suryapet",
        "Vikarabad",
        "Wanaparthy",
        "Warangal",
        "Yadadri Bhuvanagiri"
    ];

    // Load districts into dropdown

    districts.forEach(district => {

        const option = document.createElement("option");

        option.value = district;
        option.textContent = district;

        districtSelect.appendChild(option);

    });

    // Load crops based on selected district

    districtSelect.addEventListener("change", async () => {

        const district = districtSelect.value;

        cropSelect.innerHTML =
            '<option value="">Select Crop</option>';

        cropSelect.disabled = true;

        resultContainer.hidden = true;

        message.textContent = "";

        if (!district) {
            return;
        }

        try {

            const crops = await api(
                `/market-prices/crops?district=${encodeURIComponent(district)}`
            );

            crops.forEach(crop => {

                const option = document.createElement("option");

                option.value = crop;
                option.textContent = crop;

                cropSelect.appendChild(option);

            });

            cropSelect.disabled = false;

            if (crops.length === 0) {

                message.textContent =
                    "No crops available for this district.";

            }

        } catch (error) {

            message.textContent = error.message;

        }

    });

    // Search crop prices

    searchButton.addEventListener("click", async () => {

        const district = districtSelect.value;
        const crop = cropSelect.value;

        if (!district || !crop) {

            message.textContent =
                "Please select district and crop.";

            return;

        }

        message.textContent = "Loading prices...";

        resultContainer.hidden = true;

        searchButton.disabled = true;

        try {

            const data = await api(
                `/market-prices/search?district=${encodeURIComponent(district)}&crop=${encodeURIComponent(crop)}`
            );

            // Display today's price

            currentPrice.textContent =
                data.currentPrice !== null
                    ? `₹${data.currentPrice}`
                    : "Not available";

            // Display previous 7-day minimum price

            minPrice.textContent =
                data.minPrice !== null
                    ? `₹${data.minPrice}`
                    : "Not available";

            // Display previous 7-day maximum price

            maxPrice.textContent =
                data.maxPrice !== null
                    ? `₹${data.maxPrice}`
                    : "Not available";

            resultContainer.hidden = false;

            message.textContent = data.message;

        } catch (error) {

            message.textContent = error.message;

        } finally {

            searchButton.disabled = false;

        }

    });

});