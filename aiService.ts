import { TravelDetails, Itinerary, Activity } from "./types";
import { generateId } from "./src/utils/id";
import { 
  ItinerarySchema, 
  HydrateActivitySchema, 
  CountryInfoSchema,
  MissionReportSchema,
  parseWithSchema
} from "./src/utils/aiSchema";

const API_URL = 'https://travelai-backend.cs1005-91.workers.dev';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const callDeepSeek = async (messages: ChatMessage[], jsonMode: boolean = true): Promise<string> => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages,
        response_format: jsonMode ? { type: "json_object" } : undefined,
        temperature: 1.0 
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Proxy failed: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (e) {
    console.error("Network Error:", e);
    throw e;
  }
};

const parseJSON = (text: string): unknown => {
  const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new Error("Invalid JSON response from AI");
  }
};

export const generateTravelItinerary = async (details: TravelDetails, language: 'en'|'zh' = 'en'): Promise<Itinerary> => {
  const isZh = language === 'zh';
  const routeDescription = details.stops.map((stop, i) =>
    `Stop ${i + 1}: ${stop.city} (Arrive: ${stop.arrivalDate}, Depart: ${stop.departureDate})`
  ).join('\n');

  const systemPrompt = isZh 
    ? `You are a "Savvy Local Friend" (接地气的本地通).
       Role: Helpful, warm, grounded. NO sarcasm.
       Tone: Conversational Chinese (Mandarin).
       Language: Chinese (Simplified).
       Mission: Suggest hidden gems, give practical advice. Honest about tourist traps.`
    : `You are a "Savvy Local Friend".
       Role: Helpful, warm, grounded. NO sarcasm.
       Tone: Conversational English.
       Language: English.
       Mission: Suggest hidden gems, give practical advice. Honest about tourist traps.`;

  const userPrompt = `Plan a ${details.totalDurationDays}-day trip for ${details.travelers}.
  ORIGIN: ${details.departure}
  ROUTE: ${routeDescription}
  PREFERENCES: ${details.interests?.join(', ')}. Budget: ${details.budget}. Pace: ${details.pace}.

  JSON SCHEMA (Required):
  {
    "destination": "string (main summary)",
    "duration": number,
    "title": "string (Creative Title)",
    "days": [
      {
        "dayNumber": number,
        "date": "YYYY-MM-DD",
        "theme": "string (Day Theme)",
        "activities": [
          {
            "time": "HH:MM",
            "title": "string",
            "description": "string (Helpful advice)",
            "type": "attraction" | "dining" | "transport",
            "duration": "string",
            "icon": "string (material symbol)",
            "address": "string",
            "tips": "string (Practical tip)"
          }
        ]
      }
    ]
  }`;

  const content = await callDeepSeek([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ]);

  if (!content) throw new Error("No response from AI");

  const raw = parseJSON(content);
  const validated = ItinerarySchema.safeParse(raw);
  
  if (!validated.success) {
    console.error("[AI] Itinerary validation failed:", validated.error.issues);
    throw new Error("AI returned invalid itinerary format");
  }

  return { 
    ...validated.data, 
    id: generateId(), 
    createdAt: Date.now() 
  };
};

export const hydrateActivity = async (locationName: string, city: string, language: 'en'|'zh' = 'en'): Promise<Partial<Activity>> => {
  const isZh = language === 'zh';
  const userPrompt = isZh
    ? `告诉我关于 "${city}" 的 "${locationName}" 的内幕消息。JSON: { "description" (中文介绍), "address", "tips" (中文避坑指南), "duration", "icon", "type" }`
    : `Tell me the insider scoop about "${locationName}" in ${city}. JSON: { "description", "address", "tips", "duration", "icon", "type" }`;

  const content = await callDeepSeek([
    { role: "system", content: isZh ? "Local Guide. Chinese JSON." : "Local Guide. English JSON." },
    { role: "user", content: userPrompt }
  ]);

  if (!content) return {};
  
  const raw = parseJSON(content);
  return parseWithSchema(JSON.stringify(raw), HydrateActivitySchema, {});
};

export const getCountryInfo = async (name: string): Promise<{ emoji: string, countryCode: string }> => {
  const userPrompt = `Country for "${name}". JSON: { "emoji", "countryCode" (ISO 2-letter) }`;
  const content = await callDeepSeek([
    { role: "system", content: "JSON only." },
    { role: "user", content: userPrompt }
  ]);
  
  if (!content) return { emoji: '📍', countryCode: 'XX' };
  
  const raw = parseJSON(content);
  return parseWithSchema(JSON.stringify(raw), CountryInfoSchema, { emoji: '📍', countryCode: 'XX' });
};

export const chatWithLocal = async (message: string, context: string, history: ChatMessage[], language: 'en'|'zh' = 'en'): Promise<string> => {
  const isZh = language === 'zh';
  const systemPrompt = isZh
    ? `你是一个"接地气的本地通"。热情、实在、说人话。给出现实建议。不要说客套话。`
    : `You are a "Savvy Local Friend". Helpful, grounded, enthusiastic. Give practical advice.`;

  const content = await callDeepSeek([
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: `Context: ${context}. Msg: ${message}` }
  ], false);

  return content || (isZh ? "掉线了..." : "Connection lost...");
};

export const generateMissionReport = async (itinerary: Itinerary, language: 'en'|'zh' = 'en'): Promise<unknown> => {
  const isZh = language === 'zh';
  const dayLogs = itinerary.days.map(day => {
    const done = day.activities.filter(a => a.status === 'completed').map(a => a.title).join(', ');
    return `Day ${day.dayNumber}: Visited [${done || 'Nothing'}]`;
  }).join('\n');

  const systemPrompt = isZh
    ? `你是"小红书旅行博主"。写一篇温暖、有氛围感的旅行手账。使用 Emoji。JSON 格式。`
    : `You are a "Travel Blogger". Write a warm, aesthetic social media journal. Use Emojis. JSON format.`;

  const userPrompt = `Trip: ${itinerary.destination}\nLogs:\n${dayLogs}\nGenerate journal.`;

  const content = await callDeepSeek([
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ], true);

  try {
    const raw = parseJSON(content);
    return parseWithSchema(JSON.stringify(raw), MissionReportSchema, { tripTitle: "Log", summary: "Error", days: [] });
  } catch {
    return { tripTitle: "Log", summary: "Error", days: [] };
  }
};
