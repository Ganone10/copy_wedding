document.querySelector(".rsvp-container form").addEventListener("submit", function(e) {e.preventDefault(); // Prevent the form from refreshing the page
// Collect the values
const name = document.getElementById("name").value;
const attending = document.getElementById("attending").value;
const guests = document.getElementById("guests").value;
const dietary = document.getElementById("dietary").value;
const message = document.getElementById("message").value;

// Print them to the console
console.log("RSVP Submission:");
console.log("Name:", name);
console.log("Attending:", attending);
console.log("Guests:", guests);
console.log("Dietary:", dietary);
console.log("Message:", message);
});
