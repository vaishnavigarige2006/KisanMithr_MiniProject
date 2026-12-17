
document.addEventListener("DOMContentLoaded", () => {
    const phoneInput = document.getElementById("phone");
    const otpInput = document.getElementById("otp");

    const requestButton = document.getElementById("requestOtp");
    const verifyButton = document.getElementById("verifyOtp");

    const message = document.getElementById("loginMessage");

    let currentPhone = "";

    function showMessage(text) {
        if (message) message.textContent = text;
    }

    requestButton?.addEventListener("click", async () => {
        currentPhone = phoneInput.value.trim();

        if (!/^[6-9]\d{9}$/.test(currentPhone)) {
            showMessage("Enter a valid 10-digit mobile number.");
            return;
        }

        requestButton.disabled = true;

        try {
            const response = await fetch("/api/auth/request-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ phone: currentPhone })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to send OTP.");
            }

            showMessage(
                data.demoOtp
                    ? `Demo OTP: ${data.demoOtp}`
                    : "OTP sent successfully. Check your phone."
            );

            otpInput.disabled = false;
            verifyButton.disabled = false;

        } catch (error) {
            showMessage(error.message);
        } finally {
            requestButton.disabled = false;
        }
    });

    verifyButton?.addEventListener("click", async () => {
        const otp = otpInput.value.trim();

        if (!currentPhone) {
            showMessage("Please request an OTP first.");
            return;
        }

        if (!/^\d{4,6}$/.test(otp)) {
            showMessage("Enter the valid OTP.");
            return;
        }

        verifyButton.disabled = true;

        try {
            const response = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    phone: currentPhone,
                    otp: otp
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success || !data.token) {
                throw new Error(data.message || "OTP verification failed.");
            }

            sessionStorage.setItem("token", data.token);
            if (data.user) sessionStorage.setItem("user", JSON.stringify(data.user));
            sessionStorage.setItem("kisanMithrToken", data.token);
            sessionStorage.setItem("kisanMithrPhone", currentPhone);

            window.location.href = "/dashboard.html";

        } catch (error) {
            showMessage(error.message);
            verifyButton.disabled = false;
        }
    });
});
