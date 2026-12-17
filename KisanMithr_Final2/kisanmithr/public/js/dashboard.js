
document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("featureSearch");
    const cards = document.querySelectorAll(".feature-card");

    searchInput?.addEventListener("input", () => {
        const searchText = searchInput.value.toLowerCase().trim();

        cards.forEach(card => {
            const cardText = card.innerText.toLowerCase();

            card.style.display =
                cardText.includes(searchText) ? "" : "none";
        });
    });
});
