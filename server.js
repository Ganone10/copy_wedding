const express = require("express");
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// --- CRITICAL HEROKU ADJUSTMENTS ---

// 1. Configure CORS to allow access from your GitHub Pages URL
//    REPLACE THE URL BELOW with your actual GitHub Pages URL!
const allowedOrigin = 'https://your-github-username.github.io';

const corsOptions = {
    origin: allowedOrigin,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
// Use express's built-in body-parser functionality
app.use(express.json());
// Remove the explicit 'app.use(bodyParser.json());' line above if using express 4.16.0+

// 2. Define the PORT using Heroku's environment variable
const PORT = process.env.PORT || 3000;

// --- END CRITICAL ADJUSTMENTS ---

app.post("/send-rsvp", async (req, res) => {
    const { name, attending, guests, dietary, message } = req.body;

    // IMPORTANT: Move the response to send feedback after the transporter is set up,
    // but before the email is actually sent, or based on success/failure.
    // For now, we'll send a success response immediately (or on success):

    try {
        let transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                // It is highly recommended to use environment variables for sensitive data!
                user: process.env.EMAIL_USER || "alexisalarawedding@gmail.com",
                pass: process.env.EMAIL_PASS || "gymh ozam bjdn dclg"
            },
            tls: {
                rejectUnauthorized: false
            }
        });

        const mailOptions = {
            from: `"RSVP Form" <alexis.andreani@gmail.com>`,
            to: "alexisalarawedding@gmail.com",
            subject: "New RSVP Submission",
            text: `
                Name: ${name}
                Attending: ${attending}
                Guests: ${guests}
                Dietary: ${dietary}
                Message: ${message}
            `
        };

        // Send the email and handle the promise to respond to the client.
        await transporter.sendMail(mailOptions);

        // Send a success response back to the GitHub Pages frontend
        res.json({ success: true, message: "RSVP received and email sent successfully." });

    } catch (error) {
        console.error("Email or Transport error:", error);
        // Send a failure response back to the GitHub Pages frontend
        res.status(500).json({ success: false, message: "Failed to send email.", error: error.message });
    }
});

// 3. Listen on the Heroku-assigned PORT
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));