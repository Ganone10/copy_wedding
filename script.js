console.log('Happy developing ✨');

// script.js

// ** IMPORTANT: REPLACE WITH YOUR HEROKU APP URL **
// This must be the absolute URL for the endpoint defined on your Heroku server.
const HEROKU_API_URL = "https://your-unique-app-name.herokuapp.com/send-rsvp";


// Wait until the DOM is fully loaded
document.addEventListener("DOMContentLoaded", function() {
    const form = document.querySelector(".rsvp-container form");


    // Create and append the overlay
    const overlay = document.createElement("div");
    overlay.className = "rsvp-overlay";
    document.body.appendChild(overlay);

    // Create and append the feedback element once
    const feedback = document.createElement("div");
    feedback.className = "rsvp-feedback";
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    feedback.innerHTML = ''; // filled dynamically
    document.body.appendChild(feedback);


    let hideTimeout = null;
    function showFeedback(text, { error = false, autoHide = true, duration = 3200 } = {}) {
        // clear previous timer
        if (hideTimeout) {
            clearTimeout(hideTimeout);
            hideTimeout = null;
        }
        feedback.textContent = text;

        feedback.classList.toggle("error", error);
        feedback.classList.add("show");
        overlay.classList.add("show"); // Ensure overlay shows with feedback

        if (autoHide) {
            hideTimeout = setTimeout(() => {
                feedback.classList.remove("show");
                overlay.classList.remove("show"); // Hide overlay when feedback hides
                hideTimeout = null;
            }, duration);
        }
    }


    // Optional: tap to dismiss immediately
    feedback.addEventListener("click", () => {
        feedback.classList.remove("show");
        overlay.classList.remove("show");
        if (hideTimeout) {
            clearTimeout(hideTimeout);
            hideTimeout = null;
        }
    });

    overlay.addEventListener("click", () => {
        feedback.classList.remove("show");
        overlay.classList.remove("show");
        if (hideTimeout) {
            clearTimeout(hideTimeout);
            hideTimeout = null;
        }
    });



    form.addEventListener("submit", async function(e) {
        e.preventDefault(); // Prevent form from refreshing the page

        // Collect the values
        const data = {
            name: document.getElementById("name").value,
            attending: document.getElementById("attending").value,
            guests: document.getElementById("guests").value,
            dietary: document.getElementById("dietary").value,
            message: document.getElementById("message").value
        };

        // 1. Immediate visual feedback
        showFeedback("Sending your RSVP...", { error: false, autoHide: false }); // Show loading state, don't hide automatically

        try {
            // 2. Use the Heroku URL instead of localhost
            const response = await fetch(HEROKU_API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });

            // Check for non-OK HTTP status (e.g., 404, 500)
            if (!response.ok) {
                // Try to read server's error message if available
                const errorBody = await response.json().catch(() => ({}));
                throw new Error(errorBody.message || `Server responded with status ${response.status}`);
            }

            const result = await response.json();

            // 3. Replace alert() with showFeedback()
            if (result.success) {
                showFeedback("RSVP successfully sent! Thank you for your response.", { error: false });
                form.reset(); // Reset the form
            } else {
                // Handle cases where server is OK, but email logic failed (result.success is false)
                showFeedback(`Failed to send RSVP: ${result.message || "An unknown issue occurred."}`, { error: true });
            }
        } catch (err) {
            console.error("Fetch or server error:", err);
            // 4. Handle network/CORS/unhandled errors with feedback
            showFeedback("An error occurred! Please check your network connection or try again later.", { error: true, duration: 8000 });
        }
    });
});