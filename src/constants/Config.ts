// constants/Config.ts
// Configuration constants for the application

// Gemini API Key - In production, this should be secured
// Options for securing:
// 1. Use Google Cloud API Key restrictions (restrict to app bundle ID)
// 2. Implement rate limiting
// 3. Rotate keys periodically
// 4. Consider using a backend proxy for production

export const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";

if (!GEMINI_API_KEY) {
    console.warn(
        "⚠️ GEMINI_API_KEY not found. Plan generation will fail. Please set EXPO_PUBLIC_GEMINI_API_KEY in your .env file.",
    );
}

// Server API URL for image optimization
// Set this to your DigitalOcean server URL
export const SERVER_API_URL = process.env.EXPO_PUBLIC_API_URL;

// Image optimization endpoint
export const IMAGE_OPTIMIZER_ENDPOINT = `${SERVER_API_URL}/api/optimize-selfie`;
