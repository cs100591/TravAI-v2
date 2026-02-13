ni# DeepSeek AI Migration Plan

## Goal
Replace Google Gemini (`@google/genai`) with DeepSeek (`openai` SDK, as DeepSeek is OpenAI-compatible) for itinerary generation.

## Prerequisites
- User must provide a **DeepSeek API Key**.
- DeepSeek API uses `https://api.deepseek.com`.

## Proposed Changes

### 1. Dependencies
- **Remove**: `@google/genai`
- **Install**: `openai` (Standard SDK for DeepSeek)

### 2. Configuration
#### [MODIFY] [.env.local](file:///Users/cssee/Dev/Travel%20Itenary/travelai-itinerary-generator%202/.env.local)
- Replace `GEMINI_API_KEY` with `DEEPSEEK_API_KEY`.

#### [MODIFY] [vite.config.ts](file:///Users/cssee/Dev/Travel%20Itenary/travelai-itinerary-generator%202/vite.config.ts)
- Update `define` to expose `process.env.DEEPSEEK_API_KEY`.

### 3. Service Layer
#### [NEW] [aiService.ts](file:///Users/cssee/Dev/Travel%20Itenary/travelai-itinerary-generator%202/aiService.ts)
- Create a new service using `OpenAI` client.
- Base URL: `https://api.deepseek.com`
- Model: `deepseek-chat` (or `deepseek-reasoner`).
- Implement `generateTravelItinerary`, `hydrateActivity`, `getCountryInfo` matching the existing interface.
- Adapt Prompt: DeepSeek generally follows standard chat prompts. We will use `json_mode` if supported, or strict instructions for JSON output.

#### [DELETE] [geminiService.ts](file:///Users/cssee/Dev/Travel%20Itenary/travelai-itinerary-generator%202/geminiService.ts)
- Delete after migration is verified.

### 4. Component Updates
#### [MODIFY] [InputScreen.tsx](file:///Users/cssee/Dev/Travel%20Itenary/travelai-itinerary-generator%202/components/InputScreen.tsx)
- Import `generateTravelItinerary` from `aiService.ts`.

#### [MODIFY] [ItineraryScreen.tsx](file:///Users/cssee/Dev/Travel%20Itenary/travelai-itinerary-generator%202/components/ItineraryScreen.tsx)
- Import `hydrateActivity`, `getCountryInfo` from `aiService.ts`.

## Verification
- User adds DeepSeek Key.
- Run `npm run dev` / `npm run build`.
- Generate an itinerary to verify the new API integration.
