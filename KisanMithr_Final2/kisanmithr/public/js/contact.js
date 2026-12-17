/* KISAN MITHR - CONTACT FORM SUBMISSION */
(() => {
    const form = document.getElementById("contactForm");
    const status = document.getElementById("contactStatus");
    const submitButton = document.getElementById("contactSubmit");

    if (!form || !status || !submitButton) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        status.textContent = "";
        status.className = "";

        const payload = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("mobile").value.trim(),
            subject: document.getElementById("subject").value,
            message: document.getElementById("message").value.trim()
        };

        if (!payload.name || !payload.email || !payload.subject || !payload.message) {
            status.textContent = "Please complete all required fields.";
            status.style.color = "#b42318";
            return;
        }

        if (payload.phone && !/^[6-9]\d{9}$/.test(payload.phone)) {
            status.textContent = "Enter a valid 10-digit mobile number, or leave it blank.";
            status.style.color = "#b42318";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(result.message || "Unable to send your message. Please try again.");
            }

            status.textContent = result.message || "Your message was sent successfully!";
            status.style.color = "#28743b";
            form.reset();
        } catch (error) {
            console.error("Contact form submission error:", error);
            status.textContent = error.message || "Network error. Please try again.";
            status.style.color = "#b42318";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Message";
        }
    });
})();
