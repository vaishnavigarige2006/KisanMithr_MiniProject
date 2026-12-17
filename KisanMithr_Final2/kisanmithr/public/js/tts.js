
document.addEventListener("click", function (event) {

    // Start reading
    if (event.target.closest("#speakButton")) {

        if (!("speechSynthesis" in window)) {
            alert("Your browser does not support voice reading.");
            return;
        }

        window.speechSynthesis.cancel();

        const main = document.querySelector("main");

        if (!main) {
            alert("No page content found to read.");
            return;
        }

        // Read the main page content
        const content = main.cloneNode(true);

        // Remove elements that should not be read
        content.querySelectorAll(
            "button, input, select, textarea, script, style"
        ).forEach(element => element.remove());

        const text = content.innerText.trim();

        if (!text) {
            alert("No readable content found.");
            return;
        }

        const language =
            localStorage.getItem("kisanMithrLanguage") || "en";

        const speech = new SpeechSynthesisUtterance(text);

        speech.lang =
            language === "te" ? "te-IN" :
            language === "hi" ? "hi-IN" : "en-IN";

        speech.rate = 0.9;
        speech.pitch = 1;

        window.speechSynthesis.speak(speech);
    }

    // Stop reading
    if (event.target.closest("#stopSpeakButton")) {
        window.speechSynthesis.cancel();
    }

});
