
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("❌ GEMINI_API_KEY is missing in backend/.env");
}

const ai = new GoogleGenAI({
    apiKey: apiKey
});

// ==================================
// TEST API
// ==================================

app.get("/test", (req, res) => {

    console.log("Test API is working!");

    res.send("Backend is working perfectly!");
});

// ==================================
// ANALYZE INTERVIEW ANSWER API
// ==================================

app.post("/api/analyze", async (req, res) => {

    console.log("Analyze API called!");

    try {

        const { prompt } = req.body;

        // Check prompt
        if (!prompt) {

            return res.status(400).json({
                error: "Prompt is required"
            });
        }

        // Check API key
        if (!apiKey) {

            return res.status(500).json({
                error: "Gemini API key is missing. Check backend/.env"
            });
        }

        console.log("Sending request to Gemini...");

        // Generate AI response
        const response = await ai.models.generateContent({

           model: "gemini-3.5-flash-lite",

            contents: prompt

        });

        console.log("Gemini response received!");

        // Send feedback to frontend
        res.json({

            feedback: response.text

        });

    } catch (error) {

        console.error("Gemini API Error:", error);

        res.status(500).json({

            error: error.message || "Unknown Gemini API error."

        });
    }
});

// ==================================
// START SERVER
// ==================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {

    console.log("--------------------------------");

    console.log("InterviewMirror AI Backend Started");

    console.log(`Server running at http://localhost:${PORT}`);

    console.log("--------------------------------");

});
