
// import { NextRequest, NextResponse } from "next/server";
// import { ObjectId } from "mongodb";
// import { getDatabase } from "@/lib/mongodb";
// import { ZERA_KNOWLEDGE } from "@/lib/knowledge";
// import {
//   getDemoReply,
//   type ChatMessage,
//   type ZeraLanguage,
// } from "@/lib/demo";

// export const runtime = "nodejs";

// type StoredMessage = {
//   role: "user" | "assistant";
//   content: string;
//   timestamp: Date;
// };

// type Intent =
//   | "Buy Property"
//   | "Rent Property"
//   | "Sell Property"
//   | "Rent Out Property"
//   | "Find PG or Hostel"
//   | "List PG or Hostel"
//   | "List New Project"
//   | "Just Exploring";

// type Requirements = {
//   intent?: Intent;
//   transaction?: string;
//   customerType?: string;
//   propertyType?: string;
//   bhk?: string;
//   locality?: string;
//   city?: string;
//   budget?: string;
//   area?: string;
//   expectedPrice?: string;
//   expectedRent?: string;
//   occupancy?: string;
//   roomType?: string;
//   capacity?: string;
//   projectName?: string;
//   priceRange?: string;
// };

// type OpenAIResponse = {
//   choices?: {
//     message?: {
//       content?: string | null;
//     };
//   }[];
// };

// const validLanguages: ZeraLanguage[] = [
//   "English",
//   "Hindi",
//   "Marathi",
// ];

// const validIntents: Intent[] = [
//   "Buy Property",
//   "Rent Property",
//   "Sell Property",
//   "Rent Out Property",
//   "Find PG or Hostel",
//   "List PG or Hostel",
//   "List New Project",
//   "Just Exploring",
// ];

// function getLanguage(value: unknown): ZeraLanguage {
//   return typeof value === "string" &&
//     validLanguages.includes(value as ZeraLanguage)
//     ? (value as ZeraLanguage)
//     : "English";
// }

// function getHistory(value: unknown): ChatMessage[] {
//   if (!Array.isArray(value)) return [];

//   return value
//     .filter(
//       (item): item is ChatMessage =>
//         !!item &&
//         typeof item === "object" &&
//         (item.role === "user" || item.role === "assistant") &&
//         typeof item.content === "string"
//     )
//     .map((item) => ({
//       role: item.role,
//       content: item.content.trim().slice(0, 4000),
//     }))
//     .filter((item) => item.content.length > 0)
//     .slice(-30);
// }

// function normalizeIntent(value: unknown): Intent | undefined {
//   if (typeof value !== "string") return undefined;

//   const normalized = value.trim().toLowerCase();

//   const intentMap: Record<string, Intent> = {
//     buy: "Buy Property",
//     "buy property": "Buy Property",
//     buying: "Buy Property",

//     rent: "Rent Property",
//     "rent property": "Rent Property",
//     renting: "Rent Property",

//     sell: "Sell Property",
//     "sell property": "Sell Property",
//     selling: "Sell Property",

//     "rent out": "Rent Out Property",
//     "rent out property": "Rent Out Property",
//     letting: "Rent Out Property",

//     "find pg": "Find PG or Hostel",
//     "find hostel": "Find PG or Hostel",
//     "find pg or hostel": "Find PG or Hostel",

//     "list pg": "List PG or Hostel",
//     "list hostel": "List PG or Hostel",
//     "list pg or hostel": "List PG or Hostel",

//     "list new project": "List New Project",
//     "new project": "List New Project",

//     "just exploring": "Just Exploring",
//     exploring: "Just Exploring",
//   };

//   return intentMap[normalized];
// }

// function detectIntent(messages: ChatMessage[]): Intent | undefined {
//   const userMessages = messages
//     .filter((item) => item.role === "user")
//     .slice()
//     .reverse();

//   for (const item of userMessages) {
//     const detected = normalizeIntent(item.content);
//     if (detected) return detected;
//   }

//   return undefined;
// }

// function cleanAnswer(value: string): string {
//   return value
//     .trim()
//     .replace(/[.!?]+$/, "")
//     .slice(0, 150);
// }

// /**
//  * Finds the user's answer immediately following an assistant question.
//  * Example:
//  * Assistant: How many BHK are you looking for?
//  * User: 2
//  * Returns: "2"
//  */
// function getContextualAnswer(
//   messages: ChatMessage[],
//   keywords: RegExp
// ): string | undefined {
//   for (let i = messages.length - 2; i >= 0; i--) {
//     const assistantMessage = messages[i];
//     const nextMessage = messages[i + 1];

//     if (
//       assistantMessage.role === "assistant" &&
//       nextMessage?.role === "user" &&
//       keywords.test(assistantMessage.content)
//     ) {
//       const answer = cleanAnswer(nextMessage.content);

//       if (answer && answer.split(/\s+/).length <= 10) {
//         return answer;
//       }

//       return undefined;
//     }
//   }

//   return undefined;
// }

// function extractCity(
//   messages: ChatMessage[],
//   explicitCity?: string
// ): string | undefined {
//   if (explicitCity?.trim()) {
//     return cleanAnswer(explicitCity);
//   }

//   const contextualCity = getContextualAnswer(
//     messages,
//     /\b(which city|what city|interested in which city|preferred city|city are you)\b/i
//   );

//   if (contextualCity) return contextualCity;

//   const allText = messages
//     .filter((item) => item.role === "user")
//     .map((item) => item.content)
//     .join("\n");

//   const knownCities = [
//     "Pune",
//     "Mumbai",
//     "Bengaluru",
//     "Bangalore",
//     "Delhi",
//     "Hyderabad",
//     "Chennai",
//     "Nashik",
//     "Nagpur",
//     "Thane",
//     "Noida",
//     "Gurugram",
//     "Gurgaon",
//     "Ahmedabad",
//     "Kolkata",
//   ];

//   for (const city of knownCities) {
//     const regex = new RegExp(
//       `\\b${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
//       "i"
//     );

//     if (regex.test(allText)) {
//       return city === "Bangalore" ? "Bengaluru" : city;
//     }
//   }

//   return undefined;
// }

// function extractRequirements(
//   messages: ChatMessage[],
//   intent?: Intent,
//   explicitCity?: string
// ): Requirements {
//   const result: Requirements = {};

//   const userMessages = messages
//     .filter((item) => item.role === "user")
//     .map((item) => item.content.trim());

//   const allText = userMessages.join("\n");
//   const lower = allText.toLowerCase();

//   result.intent = intent || detectIntent(messages);

//   if (result.intent) {
//     const intentDetails: Record<
//       Intent,
//       { transaction: string; customerType: string }
//     > = {
//       "Buy Property": {
//         transaction: "Buy",
//         customerType: "Buyer",
//       },
//       "Rent Property": {
//         transaction: "Rent",
//         customerType: "Tenant",
//       },
//       "Sell Property": {
//         transaction: "Sell",
//         customerType: "Owner",
//       },
//       "Rent Out Property": {
//         transaction: "Rent Out",
//         customerType: "Owner",
//       },
//       "Find PG or Hostel": {
//         transaction: "Find Accommodation",
//         customerType: "Tenant / Student",
//       },
//       "List PG or Hostel": {
//         transaction: "List Accommodation",
//         customerType: "PG Owner",
//       },
//       "List New Project": {
//         transaction: "Project Promotion",
//         customerType: "Builder",
//       },
//       "Just Exploring": {
//         transaction: "Explore",
//         customerType: "Not assigned",
//       },
//     };

//     result.transaction = intentDetails[result.intent].transaction;
//     result.customerType = intentDetails[result.intent].customerType;
//   }

//   // CITY
//   result.city = extractCity(messages, explicitCity);

//   // PROPERTY TYPE
//   const propertyTypes: {
//     pattern: RegExp;
//     value: string;
//   }[] = [
//     { pattern: /\b(flat|apartment)\b/i, value: "Apartment" },
//     { pattern: /\bindependent house\b/i, value: "Independent House" },
//     { pattern: /\bhouse\b/i, value: "House" },
//     { pattern: /\bvilla\b/i, value: "Villa" },
//     { pattern: /\b(plot|land)\b/i, value: "Plot / Land" },
//     { pattern: /\boffice space\b/i, value: "Office Space" },
//     { pattern: /\bshop\b/i, value: "Shop" },
//     { pattern: /\bcommercial\b/i, value: "Commercial Property" },
//   ];

//   for (const item of propertyTypes) {
//     if (item.pattern.test(lower)) {
//       result.propertyType = item.value;
//       break;
//     }
//   }

//   const contextualPropertyType = getContextualAnswer(
//     messages,
//     /\b(property type|type of property|what kind of property|which type of property)\b/i
//   );

//   if (contextualPropertyType) {
//     const answer = contextualPropertyType.toLowerCase();

//     if (/flat|apartment/.test(answer)) {
//       result.propertyType = "Apartment";
//     } else if (/villa/.test(answer)) {
//       result.propertyType = "Villa";
//     } else if (/independent house/.test(answer)) {
//       result.propertyType = "Independent House";
//     } else if (/house/.test(answer)) {
//       result.propertyType = "House";
//     } else if (/plot|land/.test(answer)) {
//       result.propertyType = "Plot / Land";
//     } else if (/office/.test(answer)) {
//       result.propertyType = "Office Space";
//     } else if (/shop/.test(answer)) {
//       result.propertyType = "Shop";
//     } else if (/commercial/.test(answer)) {
//       result.propertyType = "Commercial Property";
//     }
//   }

//   // BHK
//   // IMPORTANT: use (10|[1-9]), not [1-10].
//   // This accepts 1 through 10 BHK, including 2bhk and 2BHK.
//   const bhkMatch = allText.match(
//     /(?:^|\b)(10|[1-9])\s*(?:bhk\b|bedrooms?\b|bed\s*rooms?\b)/i
//   );

//   if (bhkMatch) {
//     result.bhk = `${bhkMatch[1]} BHK`;
//   }

//   // Also accept a standalone number after the BHK question.
//   // Example: Assistant asks "How many BHK?" and user replies "2".
//   const contextualBhk = getContextualAnswer(
//     messages,
//     /\b(how many bhk|how many bedrooms|number of bedrooms|configuration)\b/i
//   );

//   if (contextualBhk) {
//     const match = contextualBhk.match(/^\s*(10|[1-9])\s*(?:bhk)?\s*$/i);

//     if (match) {
//       result.bhk = `${match[1]} BHK`;
//     }
//   }

//   // LOCALITY
//   const contextualLocality = getContextualAnswer(
//     messages,
//     /\b(locality|preferred area|which area|neighbourhood|neighborhood)\b/i
//   );

//   if (contextualLocality) {
//     result.locality = contextualLocality;
//   }

//   const knownLocalities = [
//     "Kothrud",
//     "Baner",
//     "Wakad",
//     "Viman Nagar",
//     "Hinjawadi",
//     "Hadapsar",
//     "Kharadi",
//     "Aundh",
//     "Pimple Saudagar",
//     "Kondhwa",
//     "Bavdhan",
//     "Karve Nagar",
//     "Magarpatta",
//     "Kalyani Nagar",
//     "Koregaon Park",
//     "Pimple Nilakh",
//     "Deccan",
//     "Shivajinagar",
//     "Bhosari",
//     "Pimple Gurav",
//     "Warje",
//     "Undri",
//     "NIBM",
//     "Balewadi",
//     "Ravet",
//   ];

//   for (const locality of knownLocalities) {
//     const regex = new RegExp(
//       `\\b${locality.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
//       "i"
//     );

//     if (regex.test(allText)) {
//       result.locality = locality;
//       break;
//     }
//   }

//   // MONEY / BUDGET / SELLING PRICE / RENT
//   const moneyPattern =
//     /(?:₹|rs\.?|inr)\s*[\d,.]+\s*(?:cr|crore|lakh|lac|k|thousand)?|\b\d+(?:,\d{3})+(?:\.\d+)?\s*(?:cr|crore|lakh|lac|k|thousand)?|\b\d+(?:\.\d+)?\s*(?:k|thousand|lakh|lac|crore)\b/i;

//   const moneyMatch = allText.match(moneyPattern);

//   const contextualMoney = getContextualAnswer(
//     messages,
//     /\b(budget|price|selling price|expected price|expected rent|monthly rent|price range)\b/i
//   );

//   const moneyValue = contextualMoney || moneyMatch?.[0];

//   if (moneyValue) {
//     if (result.intent === "Sell Property") {
//       result.expectedPrice = moneyValue;
//     } else if (
//       result.intent === "Rent Out Property" ||
//       result.intent === "List PG or Hostel"
//     ) {
//       result.expectedRent = moneyValue;
//     } else if (result.intent === "List New Project") {
//       result.priceRange = moneyValue;
//     } else {
//       result.budget = moneyValue;
//     }
//   }

//   // AREA
//   const areaMatch = allText.match(
//     /\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:sq\.?\s*ft|sqft|square feet|square foot)\b/i
//   );

//   const contextualArea = getContextualAnswer(
//     messages,
//     /\b(area|carpet area|built.?up area|square feet|sq ft)\b/i
//   );

//   if (contextualArea) {
//     result.area = contextualArea;
//   } else if (areaMatch) {
//     result.area = areaMatch[0];
//   }

//   // PG OCCUPANCY
//   const occupancyOptions = [
//     "Single",
//     "Double Sharing",
//     "Triple Sharing",
//     "Four Sharing",
//     "Any",
//   ];

//   for (const option of occupancyOptions) {
//     if (
//       new RegExp(
//         `\\b${option.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
//         "i"
//       ).test(allText)
//     ) {
//       result.occupancy = option;
//       break;
//     }
//   }

//   const contextualOccupancy = getContextualAnswer(
//     messages,
//     /\b(occupancy|sharing|single or sharing|room sharing)\b/i
//   );

//   if (contextualOccupancy) {
//     result.occupancy = contextualOccupancy;
//   }

//   // PG ROOM TYPE
//   const roomTypes = [
//     "Private Room",
//     "Shared Room",
//     "Boys PG",
//     "Girls PG",
//     "Co-living",
//     "Hostel",
//   ];

//   for (const roomType of roomTypes) {
//     if (lower.includes(roomType.toLowerCase())) {
//       result.roomType = roomType;
//       break;
//     }
//   }

//   const contextualRoomType = getContextualAnswer(
//     messages,
//     /\b(room type|type of room|private or shared|boys or girls)\b/i
//   );

//   if (contextualRoomType) {
//     result.roomType = contextualRoomType;
//   }

//   // PG CAPACITY
//   const capacityMatch = allText.match(
//     /\b\d+\s*(?:beds?|people|persons|students)\b/i
//   );

//   const contextualCapacity = getContextualAnswer(
//     messages,
//     /\b(capacity|how many people|how many beds|number of beds)\b/i
//   );

//   if (contextualCapacity) {
//     result.capacity = contextualCapacity;
//   } else if (capacityMatch) {
//     result.capacity = capacityMatch[0];
//   }

//   // PROJECT NAME
//   const contextualProjectName = getContextualAnswer(
//     messages,
//     /\b(project name|name of your project|what is the project called)\b/i
//   );

//   if (contextualProjectName) {
//     result.projectName = contextualProjectName;
//   }

//   return result;
// }

// function getNextQuestion(
//   requirements: Requirements,
//   language: ZeraLanguage
// ): string | null {
//   const intent = requirements.intent;

//   if (!intent || intent === "Just Exploring") {
//     return null;
//   }

//   const questions: Record<
//     string,
//     Record<ZeraLanguage, string>
//   > = {
//     city: {
//       English: "Great! 😊 Which city are you interested in?",
//       Hindi: "बहुत बढ़िया! 😊 आप किस शहर में प्रॉपर्टी देखना चाहते हैं?",
//       Marathi: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
//     },

//     propertyType: {
//       English:
//         "What type of property are you interested in: Flat/Apartment, Independent House, Villa, Plot/Land or Commercial Property?",
//       Hindi:
//         "आप किस प्रकार की प्रॉपर्टी चाहते हैं: फ्लैट/अपार्टमेंट, स्वतंत्र घर, विला, प्लॉट/जमीन या कमर्शियल प्रॉपर्टी?",
//       Marathi:
//         "तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे: फ्लॅट/अपार्टमेंट, स्वतंत्र घर, व्हिला, प्लॉट/जमीन की कमर्शियल प्रॉपर्टी?",
//     },

//     bhk: {
//       English: "How many BHK are you looking for: 1, 2, 3 or 4 BHK?",
//       Hindi: "आपको कितने BHK चाहिए: 1, 2, 3 या 4 BHK?",
//       Marathi: "तुम्हाला किती BHK हवे आहेत: 1, 2, 3 की 4 BHK?",
//     },

//     locality: {
//       English: "Which locality or area do you prefer?",
//       Hindi: "आपको कौन-सा एरिया या लोकेलिटी पसंद है?",
//       Marathi: "तुम्हाला कोणता परिसर किंवा लोकेलिटी पसंत आहे?",
//     },

//     budget: {
//       English: "What is your approximate budget?",
//       Hindi: "आपका लगभग बजट कितना है?",
//       Marathi: "तुमचे अंदाजे बजेट किती आहे?",
//     },

//     area: {
//       English: "What is the approximate property area in square feet?",
//       Hindi: "प्रॉपर्टी का लगभग एरिया कितने स्क्वेयर फीट है?",
//       Marathi: "प्रॉपर्टीचे अंदाजे क्षेत्रफळ किती स्क्वेअर फूट आहे?",
//     },

//     expectedPrice: {
//       English: "What is your expected selling price?",
//       Hindi: "आप प्रॉपर्टी किस कीमत पर बेचना चाहते हैं?",
//       Marathi: "तुम्हाला प्रॉपर्टी किती किमतीला विकायची आहे?",
//     },

//     expectedRent: {
//       English: "What monthly rent are you expecting?",
//       Hindi: "आप कितना मासिक किराया अपेक्षित कर रहे हैं?",
//       Marathi: "तुम्हाला किती मासिक भाडे अपेक्षित आहे?",
//     },

//     occupancy: {
//       English:
//         "What type of occupancy do you prefer: Single, Double Sharing or Triple Sharing?",
//       Hindi:
//         "आपको किस प्रकार का रूम चाहिए: सिंगल, डबल शेयरिंग या ट्रिपल शेयरिंग?",
//       Marathi:
//         "तुम्हाला कोणत्या प्रकारची रूम हवी आहे: सिंगल, डबल शेअरिंग की ट्रिपल शेअरिंग?",
//     },

//     roomType: {
//       English:
//         "What type of accommodation are you listing: Private Room, Shared Room, Boys PG, Girls PG or Hostel?",
//       Hindi:
//         "आप किस प्रकार की सुविधा लिस्ट करना चाहते हैं: प्राइवेट रूम, शेयर्ड रूम, बॉयज़ PG, गर्ल्स PG या हॉस्टल?",
//       Marathi:
//         "तुम्हाला कोणत्या प्रकारची सुविधा लिस्ट करायची आहे: प्रायव्हेट रूम, शेअर्ड रूम, बॉईज PG, गर्ल्स PG की हॉस्टेल?",
//     },

//     capacity: {
//       English: "How many beds or people can your PG/Hostel accommodate?",
//       Hindi: "आपके PG/Hostel में कितने बेड या लोगों की क्षमता है?",
//       Marathi: "तुमच्या PG/Hostel मध्ये किती बेड किंवा लोकांची क्षमता आहे?",
//     },

//     projectName: {
//       English: "What is the name of your project?",
//       Hindi: "आपके प्रोजेक्ट का नाम क्या है?",
//       Marathi: "तुमच्या प्रोजेक्टचे नाव काय आहे?",
//     },

//     priceRange: {
//       English: "What is the approximate price range of your project?",
//       Hindi: "आपके प्रोजेक्ट की अनुमानित प्राइस रेंज क्या है?",
//       Marathi: "तुमच्या प्रोजेक्टची अंदाजे किंमत किती आहे?",
//     },
//   };

//   const ask = (key: string) => questions[key][language];

//   if (!requirements.city) return ask("city");

//   if (
//     intent === "Buy Property" ||
//     intent === "Rent Property" ||
//     intent === "Sell Property" ||
//     intent === "Rent Out Property"
//   ) {
//     if (!requirements.propertyType) {
//       return ask("propertyType");
//     }

//     if (
//       requirements.propertyType === "Apartment" &&
//       !requirements.bhk
//     ) {
//       return ask("bhk");
//     }

//     if (!requirements.locality) {
//       return ask("locality");
//     }

//     if (
//       intent === "Sell Property" ||
//       intent === "Rent Out Property"
//     ) {
//       if (!requirements.area) return ask("area");

//       if (
//         intent === "Sell Property" &&
//         !requirements.expectedPrice
//       ) {
//         return ask("expectedPrice");
//       }

//       if (
//         intent === "Rent Out Property" &&
//         !requirements.expectedRent
//       ) {
//         return ask("expectedRent");
//       }
//     } else if (!requirements.budget) {
//       return ask("budget");
//     }

//     return null;
//   }

//   if (intent === "Find PG or Hostel") {
//     if (!requirements.locality) return ask("locality");
//     if (!requirements.occupancy) return ask("occupancy");
//     if (!requirements.budget) return ask("budget");
//     return null;
//   }

//   if (intent === "List PG or Hostel") {
//     if (!requirements.locality) return ask("locality");
//     if (!requirements.roomType) return ask("roomType");
//     if (!requirements.capacity) return ask("capacity");
//     if (!requirements.expectedRent) return ask("expectedRent");
//     return null;
//   }

//   if (intent === "List New Project") {
//     if (!requirements.projectName) return ask("projectName");
//     if (!requirements.propertyType) return ask("propertyType");
//     if (!requirements.locality) return ask("locality");
//     if (!requirements.priceRange) return ask("priceRange");
//     return null;
//   }

//   return null;
// }

// function requirementsAreReady(
//   requirements: Requirements
// ): boolean {
//   const intent = requirements.intent;

//   if (!intent || intent === "Just Exploring") return false;

//   if (
//     intent === "Buy Property" ||
//     intent === "Rent Property"
//   ) {
//     return Boolean(
//       requirements.city &&
//       requirements.propertyType &&
//       (
//         requirements.propertyType !== "Apartment" ||
//         requirements.bhk
//       ) &&
//       requirements.locality &&
//       requirements.budget
//     );
//   }

//   if (
//     intent === "Sell Property" ||
//     intent === "Rent Out Property"
//   ) {
//     return Boolean(
//       requirements.city &&
//       requirements.propertyType &&
//       (
//         requirements.propertyType !== "Apartment" ||
//         requirements.bhk
//       ) &&
//       requirements.locality &&
//       requirements.area &&
//       (
//         intent === "Sell Property"
//           ? requirements.expectedPrice
//           : requirements.expectedRent
//       )
//     );
//   }

//   if (intent === "Find PG or Hostel") {
//     return Boolean(
//       requirements.city &&
//       requirements.locality &&
//       requirements.occupancy &&
//       requirements.budget
//     );
//   }

//   if (intent === "List PG or Hostel") {
//     return Boolean(
//       requirements.city &&
//       requirements.locality &&
//       requirements.roomType &&
//       requirements.capacity &&
//       requirements.expectedRent
//     );
//   }

//   if (intent === "List New Project") {
//     return Boolean(
//       requirements.city &&
//       requirements.projectName &&
//       requirements.propertyType &&
//       requirements.locality &&
//       requirements.priceRange
//     );
//   }

//   return false;
// }

// async function getAIReply(
//   history: ChatMessage[],
//   language: ZeraLanguage,
//   requirements: Requirements
// ): Promise<string | null> {
//   const apiKey = process.env.OPENAI_API_KEY;
//   if (!apiKey) return null;

//   const systemPrompt = `
// You are ZERA AI, the friendly property assistant for ZeroBriks.

// Reply in ${language}.

// Current customer intent and requirements:
// ${JSON.stringify(requirements)}

// Rules:
// 1. Be warm, professional, concise and conversational.
// 2. Answer general questions using the knowledge base.
// 3. Do not restart the conversation or repeat the welcome message.
// 4. Do not ask for information the customer has already provided.
// 5. Never change the customer's selected intent.
// 6. Do not ask a seller whether they want to rent or buy.
// 7. Do not invent listings, availability, prices or addresses.
// 8. Never claim properties have been found without actual listing data.
// 9. Do not claim that a booking, listing, payment or transaction is completed.
// 10. Never request passwords, OTPs, card details or banking credentials.
// 11. The application manages the next requirement question separately.

// ZeroBriks knowledge base:
// ${ZERA_KNOWLEDGE}
// `;

//   try {
//     const response = await fetch(
//       "https://api.openai.com/v1/chat/completions",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${apiKey}`,
//         },
//         body: JSON.stringify({
//           model: process.env.OPENAI_MODEL || "gpt-4o-mini",
//           messages: [
//             { role: "system", content: systemPrompt },
//             ...history.slice(-20).map((item) => ({
//               role: item.role,
//               content: item.content,
//             })),
//           ],
//           temperature: 0.5,
//           max_tokens: 350,
//         }),
//       }
//     );

//     if (!response.ok) {
//       console.error("OpenAI API error:", await response.text());
//       return null;
//     }

//     const data = (await response.json()) as OpenAIResponse;

//     return data.choices?.[0]?.message?.content?.trim() || null;
//   } catch (error) {
//     console.error("OpenAI request failed:", error);
//     return null;
//   }
// }

// function getContactMessage(language: ZeraLanguage): string {
//   if (language === "Hindi") {
//     return "बहुत बढ़िया! 😊 आपकी प्रॉपर्टी की ज़रूरत समझ में आ गई है। आगे सहायता के लिए कृपया अपना पूरा नाम, ईमेल और मोबाइल नंबर साझा करें।";
//   }

//   if (language === "Marathi") {
//     return "छान! 😊 तुमची प्रॉपर्टीची गरज समजली आहे. पुढील मदतीसाठी कृपया तुमचे पूर्ण नाव, ईमेल आणि मोबाइल नंबर द्या.";
//   }

//   return "Perfect! 😊 I understand your property requirement. Before we proceed, may I have your full name, email address and mobile number so our team can assist you?";
// }

// function getCompletionMessage(language: ZeraLanguage): string {
//   if (language === "Hindi") {
//     return "धन्यवाद! 😊 आपकी जानकारी प्राप्त हो गई है। ZeroBriks टीम आपकी ज़रूरत के अनुसार आगे सहायता करेगी।";
//   }

//   if (language === "Marathi") {
//     return "धन्यवाद! 😊 तुमची माहिती मिळाली आहे. ZeroBriks टीम तुमच्या गरजेनुसार पुढील मदत करेल.";
//   }

//   return "Thank you! 😊 Your details have been received. The ZeroBriks team can now assist you based on your requirement.";
// }

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();

//     const message =
//       typeof body.message === "string"
//         ? body.message.trim()
//         : "";

//     const sessionId =
//       typeof body.sessionId === "string"
//         ? body.sessionId.trim()
//         : "";

//     const customerId =
//       typeof body.customerId === "string"
//         ? body.customerId.trim()
//         : "";

//     const language = getLanguage(body.language);
//     const history = getHistory(body.history);

//     const explicitIntent = normalizeIntent(body.intent);

//     const explicitCity =
//       typeof body.city === "string"
//         ? body.city.trim()
//         : undefined;

//     if (!message || !sessionId || sessionId.length > 150) {
//       return NextResponse.json(
//         {
//           success: false,
//           error: "A valid message and session ID are required.",
//         },
//         { status: 400 }
//       );
//     }

//     const db = await getDatabase();

//     let linkedCustomerId: ObjectId | undefined;

//     if (customerId) {
//       if (!ObjectId.isValid(customerId)) {
//         return NextResponse.json(
//           {
//             success: false,
//             error: "Invalid customer ID.",
//           },
//           { status: 400 }
//         );
//       }

//       const customer = await db.collection("customers").findOne({
//         _id: new ObjectId(customerId),
//         sessionId,
//       });

//       if (!customer) {
//         return NextResponse.json(
//           {
//             success: false,
//             error: "Customer not found for this session.",
//           },
//           { status: 404 }
//         );
//       }

//       linkedCustomerId = new ObjectId(customerId);
//     }

//     // Add the current message exactly once.
//     const completeHistory: ChatMessage[] = [
//       ...history,
//       {
//         role: "user",
//         content: message,
//       },
//     ];

//     const intent =
//       explicitIntent || detectIntent(completeHistory);

//     const requirements = extractRequirements(
//       completeHistory,
//       intent,
//       explicitCity
//     );

//     const readyForContact = requirementsAreReady(requirements);

//     let reply: string | null = null;
//     let responseMode: "demo" | "ai" = "demo";

//     const nextQuestion = getNextQuestion(
//       requirements,
//       language
//     );

//     if (requirements.intent === "Just Exploring") {
//       if (language === "Hindi") {
//         reply =
//           "बिल्कुल! 😊 आप आराम से ZeroBriks एक्सप्लोर कर सकते हैं। क्या आप प्रॉपर्टी खरीदने, किराए पर लेने, बेचने या PG/Hostel के बारे में जानना चाहते हैं?";
//       } else if (language === "Marathi") {
//         reply =
//           "नक्कीच! 😊 तुम्ही आरामात ZeroBriks एक्सप्लोर करू शकता. तुम्हाला प्रॉपर्टी खरेदी, भाड्याने, विक्री किंवा PG/Hostel बद्दल माहिती हवी आहे का?";
//       } else {
//         reply =
//           "Absolutely! 😊 You can explore ZeroBriks at your own pace. You can discover property buying, renting, selling, PG/Hostel options and new projects. What would you like to explore first?";
//       }
//     } else if (readyForContact && !linkedCustomerId) {
//       reply = getContactMessage(language);
//     } else if (readyForContact && linkedCustomerId) {
//       reply = getCompletionMessage(language);
//     } else if (nextQuestion) {
//       // The requirement flow controls the question.
//       // AI cannot override it with an unrelated question.
//       reply = nextQuestion;
//     } else {
//       if (process.env.OPENAI_API_KEY) {
//         reply = await getAIReply(
//           completeHistory,
//           language,
//           requirements
//         );

//         if (reply) responseMode = "ai";
//       }

//       if (!reply) {
//         reply = getDemoReply(
//           message,
//           history,
//           language
//         );

//         responseMode = "demo";
//       }
//     }

//     const now = new Date();

//     const storedMessages: StoredMessage[] = [
//       {
//         role: "user",
//         content: message,
//         timestamp: now,
//       },
//       {
//         role: "assistant",
//         content: reply,
//         timestamp: new Date(now.getTime() + 1),
//       },
//     ];

//     const conversationSet: Record<string, unknown> = {
//       language,
//       updatedAt: now,
//     };

//     if (requirements.intent) {
//       conversationSet.intent = requirements.intent;
//     }

//     if (linkedCustomerId) {
//       conversationSet.customerId = linkedCustomerId;
//     }

//     // Save anonymous and registered conversations by sessionId.
//     await db.collection("conversations").updateOne(
//       { sessionId },
//       {
//         $set: conversationSet,
//         $setOnInsert: {
//           sessionId,
//           createdAt: now,
//         },
//         $push: {
//           messages: {
//             $each: storedMessages,
//           },
//         },
//       } as never,
//       { upsert: true }
//     );

//     // Save or update the requirement lead.
//     if (requirements.intent) {
//       const summary = Object.entries(requirements)
//         .filter(([, value]) => value !== undefined)
//         .map(([key, value]) => `${key}: ${value}`)
//         .join(", ");

//       const leadSet: Record<string, unknown> = {
//         intent: requirements.intent,
//         transaction: requirements.transaction,
//         customerType: requirements.customerType,
//         language,
//         requirements,
//         summary,
//         status: readyForContact
//           ? "requirements_collected"
//           : "in_progress",
//         updatedAt: now,
//       };

//       if (linkedCustomerId) {
//         leadSet.customerId = linkedCustomerId;
//       }

//       await db.collection("property_leads").updateOne(
//         { sessionId },
//         {
//           $set: leadSet,
//           $setOnInsert: {
//             sessionId,
//             createdAt: now,
//           },
//         } as never,
//         { upsert: true }
//       );
//     }

//     return NextResponse.json({
//       success: true,
//       reply,
//       mode: responseMode,
//       intent: requirements.intent || null,
//       collectContact: readyForContact && !linkedCustomerId,
//       requirements,
//     });
//   } catch (error) {
//     console.error("Chat API error:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         error: "Something went wrong while processing your message.",
//       },
//       { status: 500 }
//     );
//   }
// }



// import { NextRequest, NextResponse } from "next/server";
// import { ObjectId } from "mongodb";
// import { getDatabase } from "@/lib/mongodb";
// import { ZERA_KNOWLEDGE } from "@/lib/knowledge";
// import {
//   getDemoReply,
//   type ChatMessage,
//   type ZeraLanguage,
// } from "@/lib/demo";

// export const runtime = "nodejs";

// type StoredMessage = {
//   role: "user" | "assistant";
//   content: string;
//   timestamp: Date;
// };

// type Intent =
//   | "Buy Property"
//   | "Rent Property"
//   | "Sell Property"
//   | "Rent Out Property"
//   | "Find PG or Hostel"
//   | "List PG or Hostel"
//   | "List New Project"
//   | "Just Exploring";

// type Requirements = {
//   intent?: Intent;
//   transaction?: string;
//   customerType?: string;
//   propertyType?: string;
//   bhk?: string;
//   locality?: string;
//   city?: string;
//   budget?: string;
//   area?: string;
//   expectedPrice?: string;
//   expectedRent?: string;
//   occupancy?: string;
//   roomType?: string;
//   capacity?: string;
//   projectName?: string;
//   priceRange?: string;
// };

// type OpenAIResponse = {
//   choices?: {
//     message?: {
//       content?: string | null;
//     };
//   }[];
// };

// const validLanguages: ZeraLanguage[] = [
//   "English",
//   "Hindi",
//   "Marathi",
// ];

// const validIntents: Intent[] = [
//   "Buy Property",
//   "Rent Property",
//   "Sell Property",
//   "Rent Out Property",
//   "Find PG or Hostel",
//   "List PG or Hostel",
//   "List New Project",
//   "Just Exploring",
// ];

// const knownCities = [
//   "Pune",
//   "Mumbai",
//   "Bengaluru",
//   "Bangalore",
//   "Delhi",
//   "Hyderabad",
//   "Chennai",
//   "Nashik",
//   "Nagpur",
//   "Thane",
//   "Noida",
//   "Gurugram",
//   "Gurgaon",
//   "Ahmedabad",
//   "Kolkata",
// ];

// const knownLocalities = [
//   "Wagholi",
//   "Kothrud",
//   "Baner",
//   "Wakad",
//   "Viman Nagar",
//   "Hinjawadi",
//   "Hinjewadi",
//   "Hadapsar",
//   "Kharadi",
//   "Aundh",
//   "Pimple Saudagar",
//   "Kondhwa",
//   "Bavdhan",
//   "Karve Nagar",
//   "Magarpatta",
//   "Kalyani Nagar",
//   "Koregaon Park",
//   "Pimple Nilakh",
//   "Deccan",
//   "Shivajinagar",
//   "Bhosari",
//   "Pimple Gurav",
//   "Warje",
//   "Undri",
//   "NIBM",
//   "Balewadi",
//   "Ravet",
//   "Dhanori",
//   "Lohegaon",
//   "Mundhwa",
//   "Chandan Nagar",
//   "Vishrantwadi",
//   "Yerawada",
//   "Pashan",
//   "Sus",
//   "Pirangut",
//   "Katraj",
//   "Dhankawadi",
//   "Bibwewadi",
//   "Fatima Nagar",
//   "Wanowrie",
//   "Keshav Nagar",
//   "Manjari",
//   "Moshi",
//   "Chikhali",
//   "Akurdi",
//   "Nigdi",
//   "Pimpri",
//   "Chinchwad",
//   "Talegaon",
//   "Dehu Road",
//   "Alandi",
//   "Charholi",
//   "Mahalunge",
//   "Punawale",
//   "Tathawade",
//   "Thergaon",
// ];

// function escapeRegex(value: string): string {
//   return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// }

// function getLanguage(value: unknown): ZeraLanguage {
//   return typeof value === "string" &&
//     validLanguages.includes(value as ZeraLanguage)
//     ? (value as ZeraLanguage)
//     : "English";
// }

// function getHistory(value: unknown): ChatMessage[] {
//   if (!Array.isArray(value)) return [];

//   return value
//     .filter(
//       (item): item is ChatMessage =>
//         !!item &&
//         typeof item === "object" &&
//         (item.role === "user" || item.role === "assistant") &&
//         typeof item.content === "string"
//     )
//     .map((item) => ({
//       role: item.role,
//       content: item.content.trim().slice(0, 4000),
//     }))
//     .filter((item) => item.content.length > 0)
//     .slice(-30);
// }

// function normalizeIntent(value: unknown): Intent | undefined {
//   if (typeof value !== "string") return undefined;

//   const normalized = value.trim().toLowerCase();

//   const intentMap: Record<string, Intent> = {
//     buy: "Buy Property",
//     "buy property": "Buy Property",
//     buying: "Buy Property",

//     rent: "Rent Property",
//     "rent property": "Rent Property",
//     renting: "Rent Property",

//     sell: "Sell Property",
//     "sell property": "Sell Property",
//     selling: "Sell Property",

//     "rent out": "Rent Out Property",
//     "rent out property": "Rent Out Property",
//     letting: "Rent Out Property",

//     "find pg": "Find PG or Hostel",
//     "find hostel": "Find PG or Hostel",
//     "find pg or hostel": "Find PG or Hostel",

//     "list pg": "List PG or Hostel",
//     "list hostel": "List PG or Hostel",
//     "list pg or hostel": "List PG or Hostel",

//     "list new project": "List New Project",
//     "new project": "List New Project",

//     "just exploring": "Just Exploring",
//     exploring: "Just Exploring",
//   };

//   return intentMap[normalized];
// }

// function detectIntent(messages: ChatMessage[]): Intent | undefined {
//   const userMessages = messages
//     .filter((item) => item.role === "user")
//     .slice()
//     .reverse();

//   for (const item of userMessages) {
//     const detected = normalizeIntent(item.content);
//     if (detected) return detected;
//   }

//   return undefined;
// }

// function cleanAnswer(value: string): string {
//   return value
//     .trim()
//     .replace(/^[\s:,-]+|[\s.!?,-]+$/g, "")
//     .slice(0, 150);
// }

// /**
//  * Finds the user's answer immediately after a matching assistant question.
//  *
//  * Supports short answers such as:
//  * Assistant: How many BHK?
//  * User: 2
//  *
//  * Assistant: तुम्हाला कोणता परिसर पसंत आहे?
//  * User: Wagholi
//  */
// function getContextualAnswer(
//   messages: ChatMessage[],
//   keywords: RegExp
// ): string | undefined {
//   for (let i = messages.length - 2; i >= 0; i--) {
//     const assistantMessage = messages[i];
//     const nextMessage = messages[i + 1];

//     if (
//       assistantMessage.role !== "assistant" ||
//       nextMessage?.role !== "user"
//     ) {
//       continue;
//     }

//     if (!keywords.test(assistantMessage.content)) {
//       continue;
//     }

//     const answer = cleanAnswer(nextMessage.content);

//     if (!answer) continue;

//     if (answer.split(/\s+/).length <= 10) {
//       return answer;
//     }
//   }

//   return undefined;
// }

// function findKnownLocation(
//   text: string,
//   locations: string[]
// ): string | undefined {
//   for (const location of locations) {
//     const regex = new RegExp(
//       `\\b${escapeRegex(location)}\\b`,
//       "i"
//     );

//     if (regex.test(text)) {
//       return location;
//     }
//   }

//   return undefined;
// }

// function extractCity(
//   messages: ChatMessage[],
//   explicitCity?: string
// ): string | undefined {
//   if (explicitCity?.trim()) {
//     return cleanAnswer(explicitCity);
//   }

//   const contextualCity = getContextualAnswer(
//     messages,
//     /which city|what city|interested in which city|preferred city|city are you|कोणत्या शहरात|किस शहर|कौन से शहर|कौन-से शहर|शहरात प्रॉपर्टी|शहरामध्ये/i
//   );

//   if (contextualCity) {
//     const known = findKnownLocation(
//       contextualCity,
//       knownCities
//     );

//     return known === "Bangalore"
//       ? "Bengaluru"
//       : known || contextualCity;
//   }

//   const allText = messages
//     .filter((item) => item.role === "user")
//     .map((item) => item.content)
//     .join("\n");

//   const city = findKnownLocation(allText, knownCities);

//   if (city === "Bangalore") return "Bengaluru";

//   return city;
// }

// function extractRequirements(
//   messages: ChatMessage[],
//   intent?: Intent,
//   explicitCity?: string
// ): Requirements {
//   const result: Requirements = {};

//   const userMessages = messages
//     .filter((item) => item.role === "user")
//     .map((item) => item.content.trim());

//   const allText = userMessages.join("\n");
//   const lower = allText.toLowerCase();

//   result.intent = intent || detectIntent(messages);

//   // TRANSACTION AND CUSTOMER TYPE

//   if (result.intent) {
//     const intentDetails: Record<
//       Intent,
//       { transaction: string; customerType: string }
//     > = {
//       "Buy Property": {
//         transaction: "Buy",
//         customerType: "Buyer",
//       },
//       "Rent Property": {
//         transaction: "Rent",
//         customerType: "Tenant",
//       },
//       "Sell Property": {
//         transaction: "Sell",
//         customerType: "Owner",
//       },
//       "Rent Out Property": {
//         transaction: "Rent Out",
//         customerType: "Owner",
//       },
//       "Find PG or Hostel": {
//         transaction: "Find Accommodation",
//         customerType: "Tenant / Student",
//       },
//       "List PG or Hostel": {
//         transaction: "List Accommodation",
//         customerType: "PG Owner",
//       },
//       "List New Project": {
//         transaction: "Project Promotion",
//         customerType: "Builder",
//       },
//       "Just Exploring": {
//         transaction: "Explore",
//         customerType: "Not assigned",
//       },
//     };

//     result.transaction =
//       intentDetails[result.intent].transaction;

//     result.customerType =
//       intentDetails[result.intent].customerType;
//   }

//   // CITY

//   result.city = extractCity(messages, explicitCity);

//   // PROPERTY TYPE

//   const propertyTypes: {
//     pattern: RegExp;
//     value: string;
//   }[] = [
//     {
//       pattern: /\b(flat|apartment)\b|फ्लॅट|फ्लैट|अपार्टमेंट/i,
//       value: "Apartment",
//     },
//     {
//       pattern: /\bindependent house\b|स्वतंत्र घर/i,
//       value: "Independent House",
//     },
//     {
//       pattern: /\bvilla\b|व्हिला|विला/i,
//       value: "Villa",
//     },
//     {
//       pattern: /\b(plot|land)\b|प्लॉट|जमीन/i,
//       value: "Plot / Land",
//     },
//     {
//       pattern: /\boffice space\b|ऑफिस स्पेस/i,
//       value: "Office Space",
//     },
//     {
//       pattern: /\bshop\b|दुकान|शॉप/i,
//       value: "Shop",
//     },
//     {
//       pattern: /\bcommercial\b|कमर्शियल/i,
//       value: "Commercial Property",
//     },
//     {
//       pattern: /\bhouse\b|घर/i,
//       value: "House",
//     },
//   ];

//   for (const item of propertyTypes) {
//     if (item.pattern.test(lower)) {
//       result.propertyType = item.value;
//       break;
//     }
//   }

//   const contextualPropertyType = getContextualAnswer(
//     messages,
//     /property type|type of property|what kind of property|which type of property|कोणत्या प्रकारची प्रॉपर्टी|किस प्रकार की प्रॉपर्टी|प्रॉपर्टीचा प्रकार|मालमत्तेचा प्रकार/i
//   );

//   if (contextualPropertyType) {
//     const answer = contextualPropertyType.toLowerCase();

//     if (/flat|apartment|फ्लॅट|फ्लैट|अपार्टमेंट/.test(answer)) {
//       result.propertyType = "Apartment";
//     } else if (/villa|व्हिला|विला/.test(answer)) {
//       result.propertyType = "Villa";
//     } else if (/independent house|स्वतंत्र घर/.test(answer)) {
//       result.propertyType = "Independent House";
//     } else if (/plot|land|प्लॉट|जमीन/.test(answer)) {
//       result.propertyType = "Plot / Land";
//     } else if (/office|ऑफिस/.test(answer)) {
//       result.propertyType = "Office Space";
//     } else if (/shop|दुकान|शॉप/.test(answer)) {
//       result.propertyType = "Shop";
//     } else if (/commercial|कमर्शियल/.test(answer)) {
//       result.propertyType = "Commercial Property";
//     } else if (/house|घर/.test(answer)) {
//       result.propertyType = "House";
//     }
//   }

//   // BHK
//   // Recognizes 2 BHK, 2bhk, 2 bedrooms and similar responses.

//   const bhkMatch = allText.match(
//     /(?:^|\b)(10|[1-9])\s*(?:bhk\b|bedrooms?\b|bed\s*rooms?\b)/i
//   );

//   if (bhkMatch) {
//     result.bhk = `${bhkMatch[1]} BHK`;
//   }

//   // Also recognizes a standalone number after a BHK question.
//   // English: How many BHK?
//   // Hindi: आपको कितने BHK चाहिए?
//   // Marathi: तुम्हाला किती BHK हवे आहेत?

//   const contextualBhk = getContextualAnswer(
//     messages,
//     /how many bhk|how many bedrooms|number of bedrooms|configuration|कितने\s*bhk|कितनी\s*bhk|किती\s*bhk|कितने बेडरूम|कितने शयनकक्ष|किती बेडरूम|शयनकक्ष/i
//   );

//   if (contextualBhk) {
//     const match = contextualBhk.match(
//       /^\s*(10|[1-9])\s*(?:bhk)?\s*$/i
//     );

//     if (match) {
//       result.bhk = `${match[1]} BHK`;
//     }
//   }

//   // LOCALITY
//   // The latest answer to a locality question takes priority.
//   // This prevents an old locality from replacing the latest answer.

//   const contextualLocality = getContextualAnswer(
//     messages,
//     /locality|preferred area|which area|neighbourhood|neighborhood|परिसर|लोकेलिटी|कोणता भाग|कोणत्या भागात|कोणता एरिया|कोणते एरिया|एरिया|इलाका|क्षेत्र|कोणत्या ठिकाणी/i
//   );

//   if (contextualLocality) {
//     const known = findKnownLocation(
//       contextualLocality,
//       knownLocalities
//     );

//     result.locality = known || contextualLocality;
//   } else {
//     result.locality = findKnownLocation(
//       allText,
//       knownLocalities
//     );
//   }

//   // MONEY / BUDGET / SELLING PRICE / RENT

//   const moneyPattern =
//     /(?:₹|rs\.?|inr)\s*[\d,.]+\s*(?:cr|crore|lakh|lac|k|thousand)?|\b\d+(?:,\d{3})+(?:\.\d+)?\s*(?:cr|crore|lakh|lac|k|thousand)?|\b\d+(?:\.\d+)?\s*(?:k|thousand|lakh|lac|crore)\b/i;

//   const moneyMatch = allText.match(moneyPattern);

//   const contextualMoney = getContextualAnswer(
//     messages,
//     /budget|price|selling price|expected price|expected rent|monthly rent|price range|बजेट|किती किंमत|कितना बजट|कितनी कीमत|किराया|भाडे|किंमत/i
//   );

//   const moneyValue = contextualMoney || moneyMatch?.[0];

//   if (moneyValue) {
//     if (result.intent === "Sell Property") {
//       result.expectedPrice = moneyValue;
//     } else if (
//       result.intent === "Rent Out Property" ||
//       result.intent === "List PG or Hostel"
//     ) {
//       result.expectedRent = moneyValue;
//     } else if (result.intent === "List New Project") {
//       result.priceRange = moneyValue;
//     } else {
//       result.budget = moneyValue;
//     }
//   }

//   // AREA

//   const areaMatch = allText.match(
//     /\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:sq\.?\s*ft|sqft|square feet|square foot)\b/i
//   );

//   const contextualArea = getContextualAnswer(
//     messages,
//     /area|carpet area|built.?up area|square feet|sq ft|क्षेत्रफळ|क्षेत्रफल|चौरस फूट/i
//   );

//   if (contextualArea) {
//     result.area = contextualArea;
//   } else if (areaMatch) {
//     result.area = areaMatch[0];
//   }

//   // PG OCCUPANCY

//   const occupancyOptions = [
//     "Double Sharing",
//     "Triple Sharing",
//     "Four Sharing",
//     "Single",
//     "Any",
//   ];

//   for (const option of occupancyOptions) {
//     const regex = new RegExp(
//       `\\b${escapeRegex(option)}\\b`,
//       "i"
//     );

//     if (regex.test(allText)) {
//       result.occupancy = option;
//       break;
//     }
//   }

//   const contextualOccupancy = getContextualAnswer(
//     messages,
//     /occupancy|sharing|single or sharing|room sharing|शेअरिंग|शेयरिंग|एकट|एकटे|सिंगल|डबल|ट्रिपल/i
//   );

//   if (contextualOccupancy) {
//     result.occupancy = contextualOccupancy;
//   }

//   // PG ROOM TYPE

//   const roomTypes = [
//     "Private Room",
//     "Shared Room",
//     "Boys PG",
//     "Girls PG",
//     "Co-living",
//     "Hostel",
//   ];

//   for (const roomType of roomTypes) {
//     if (lower.includes(roomType.toLowerCase())) {
//       result.roomType = roomType;
//       break;
//     }
//   }

//   const contextualRoomType = getContextualAnswer(
//     messages,
//     /room type|type of room|private or shared|boys or girls|रूमचा प्रकार|रूमचा प्रकार|खोलीचा प्रकार|प्रायव्हेट रूम|शेअर्ड रूम/i
//   );

//   if (contextualRoomType) {
//     result.roomType = contextualRoomType;
//   }

//   // PG CAPACITY

//   const capacityMatch = allText.match(
//     /\b\d+\s*(?:beds?|people|persons|students)\b/i
//   );

//   const contextualCapacity = getContextualAnswer(
//     messages,
//     /capacity|how many people|how many beds|number of beds|किती बेड|कितने बेड|क्षमता/i
//   );

//   if (contextualCapacity) {
//     result.capacity = contextualCapacity;
//   } else if (capacityMatch) {
//     result.capacity = capacityMatch[0];
//   }

//   // PROJECT NAME

//   const contextualProjectName = getContextualAnswer(
//     messages,
//     /project name|name of your project|what is the project called|प्रोजेक्टचे नाव|प्रोजेक्ट का नाम/i
//   );

//   if (contextualProjectName) {
//     result.projectName = contextualProjectName;
//   }

//   return result;
// }

// function getNextQuestion(
//   requirements: Requirements,
//   language: ZeraLanguage
// ): string | null {
//   const intent = requirements.intent;

//   if (!intent || intent === "Just Exploring") {
//     return null;
//   }

//   const questions: Record<
//     string,
//     Record<ZeraLanguage, string>
//   > = {
//     city: {
//       English: "Great! 😊 Which city are you interested in?",
//       Hindi: "बहुत बढ़िया! 😊 आप किस शहर में प्रॉपर्टी देखना चाहते हैं?",
//       Marathi: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
//     },

//     propertyType: {
//       English:
//         "What type of property are you interested in: Flat/Apartment, Independent House, Villa, Plot/Land or Commercial Property?",
//       Hindi:
//         "आप किस प्रकार की प्रॉपर्टी चाहते हैं: फ्लैट/अपार्टमेंट, स्वतंत्र घर, विला, प्लॉट/जमीन या कमर्शियल प्रॉपर्टी?",
//       Marathi:
//         "तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे: फ्लॅट/अपार्टमेंट, स्वतंत्र घर, व्हिला, प्लॉट/जमीन की कमर्शियल प्रॉपर्टी?",
//     },

//     bhk: {
//       English: "How many BHK are you looking for: 1, 2, 3 or 4 BHK?",
//       Hindi: "आपको कितने BHK चाहिए: 1, 2, 3 या 4 BHK?",
//       Marathi: "तुम्हाला किती BHK हवे आहेत: 1, 2, 3 की 4 BHK?",
//     },

//     locality: {
//       English: "Which locality or area do you prefer?",
//       Hindi: "आपको कौन-सा एरिया या लोकेलिटी पसंद है?",
//       Marathi: "तुम्हाला कोणता परिसर किंवा लोकेलिटी पसंत आहे?",
//     },

//     budget: {
//       English: "What is your approximate budget?",
//       Hindi: "आपका लगभग बजट कितना है?",
//       Marathi: "तुमचे अंदाजे बजेट किती आहे?",
//     },

//     area: {
//       English: "What is the approximate property area in square feet?",
//       Hindi: "प्रॉपर्टी का लगभग एरिया कितने स्क्वेयर फीट है?",
//       Marathi: "प्रॉपर्टीचे अंदाजे क्षेत्रफळ किती स्क्वेअर फूट आहे?",
//     },

//     expectedPrice: {
//       English: "What is your expected selling price?",
//       Hindi: "आप प्रॉपर्टी किस कीमत पर बेचना चाहते हैं?",
//       Marathi: "तुम्हाला प्रॉपर्टी किती किमतीला विकायची आहे?",
//     },

//     expectedRent: {
//       English: "What monthly rent are you expecting?",
//       Hindi: "आप कितना मासिक किराया अपेक्षित कर रहे हैं?",
//       Marathi: "तुम्हाला किती मासिक भाडे अपेक्षित आहे?",
//     },

//     occupancy: {
//       English:
//         "What type of occupancy do you prefer: Single, Double Sharing or Triple Sharing?",
//       Hindi:
//         "आपको किस प्रकार का रूम चाहिए: सिंगल, डबल शेयरिंग या ट्रिपल शेयरिंग?",
//       Marathi:
//         "तुम्हाला कोणत्या प्रकारची रूम हवी आहे: सिंगल, डबल शेअरिंग की ट्रिपल शेअरिंग?",
//     },

//     roomType: {
//       English:
//         "What type of accommodation are you listing: Private Room, Shared Room, Boys PG, Girls PG or Hostel?",
//       Hindi:
//         "आप किस प्रकार की सुविधा लिस्ट करना चाहते हैं: प्राइवेट रूम, शेयर्ड रूम, बॉयज़ PG, गर्ल्स PG या हॉस्टल?",
//       Marathi:
//         "तुम्हाला कोणत्या प्रकारची सुविधा लिस्ट करायची आहे: प्रायव्हेट रूम, शेअर्ड रूम, बॉईज PG, गर्ल्स PG की हॉस्टेल?",
//     },

//     capacity: {
//       English: "How many beds or people can your PG/Hostel accommodate?",
//       Hindi: "आपके PG/Hostel में कितने बेड या लोगों की क्षमता है?",
//       Marathi: "तुमच्या PG/Hostel मध्ये किती बेड किंवा लोकांची क्षमता आहे?",
//     },

//     projectName: {
//       English: "What is the name of your project?",
//       Hindi: "आपके प्रोजेक्ट का नाम क्या है?",
//       Marathi: "तुमच्या प्रोजेक्टचे नाव काय आहे?",
//     },

//     priceRange: {
//       English: "What is the approximate price range of your project?",
//       Hindi: "आपके प्रोजेक्ट की अनुमानित प्राइस रेंज क्या है?",
//       Marathi: "तुमच्या प्रोजेक्टची अंदाजे किंमत किती आहे?",
//     },
//   };

//   const ask = (key: string) => questions[key][language];

//   if (!requirements.city) return ask("city");

//   if (
//     intent === "Buy Property" ||
//     intent === "Rent Property" ||
//     intent === "Sell Property" ||
//     intent === "Rent Out Property"
//   ) {
//     if (!requirements.propertyType) {
//       return ask("propertyType");
//     }

//     if (
//       requirements.propertyType === "Apartment" &&
//       !requirements.bhk
//     ) {
//       return ask("bhk");
//     }

//     if (!requirements.locality) {
//       return ask("locality");
//     }

//     if (
//       intent === "Sell Property" ||
//       intent === "Rent Out Property"
//     ) {
//       if (!requirements.area) return ask("area");

//       if (
//         intent === "Sell Property" &&
//         !requirements.expectedPrice
//       ) {
//         return ask("expectedPrice");
//       }

//       if (
//         intent === "Rent Out Property" &&
//         !requirements.expectedRent
//       ) {
//         return ask("expectedRent");
//       }
//     } else if (!requirements.budget) {
//       return ask("budget");
//     }

//     return null;
//   }

//   if (intent === "Find PG or Hostel") {
//     if (!requirements.locality) return ask("locality");
//     if (!requirements.occupancy) return ask("occupancy");
//     if (!requirements.budget) return ask("budget");
//     return null;
//   }

//   if (intent === "List PG or Hostel") {
//     if (!requirements.locality) return ask("locality");
//     if (!requirements.roomType) return ask("roomType");
//     if (!requirements.capacity) return ask("capacity");
//     if (!requirements.expectedRent) return ask("expectedRent");
//     return null;
//   }

//   if (intent === "List New Project") {
//     if (!requirements.projectName) return ask("projectName");
//     if (!requirements.propertyType) return ask("propertyType");
//     if (!requirements.locality) return ask("locality");
//     if (!requirements.priceRange) return ask("priceRange");
//     return null;
//   }

//   return null;
// }

// function requirementsAreReady(
//   requirements: Requirements
// ): boolean {
//   const intent = requirements.intent;

//   if (!intent || intent === "Just Exploring") return false;

//   if (
//     intent === "Buy Property" ||
//     intent === "Rent Property"
//   ) {
//     return Boolean(
//       requirements.city &&
//       requirements.propertyType &&
//       (
//         requirements.propertyType !== "Apartment" ||
//         requirements.bhk
//       ) &&
//       requirements.locality &&
//       requirements.budget
//     );
//   }

//   if (
//     intent === "Sell Property" ||
//     intent === "Rent Out Property"
//   ) {
//     return Boolean(
//       requirements.city &&
//       requirements.propertyType &&
//       (
//         requirements.propertyType !== "Apartment" ||
//         requirements.bhk
//       ) &&
//       requirements.locality &&
//       requirements.area &&
//       (
//         intent === "Sell Property"
//           ? requirements.expectedPrice
//           : requirements.expectedRent
//       )
//     );
//   }

//   if (intent === "Find PG or Hostel") {
//     return Boolean(
//       requirements.city &&
//       requirements.locality &&
//       requirements.occupancy &&
//       requirements.budget
//     );
//   }

//   if (intent === "List PG or Hostel") {
//     return Boolean(
//       requirements.city &&
//       requirements.locality &&
//       requirements.roomType &&
//       requirements.capacity &&
//       requirements.expectedRent
//     );
//   }

//   if (intent === "List New Project") {
//     return Boolean(
//       requirements.city &&
//       requirements.projectName &&
//       requirements.propertyType &&
//       requirements.locality &&
//       requirements.priceRange
//     );
//   }

//   return false;
// }

// async function getAIReply(
//   history: ChatMessage[],
//   language: ZeraLanguage,
//   requirements: Requirements
// ): Promise<string | null> {
//   const apiKey = process.env.OPENAI_API_KEY;

//   if (!apiKey) return null;

//   const systemPrompt = `
// You are ZERA AI, the friendly property assistant for ZeroBriks.

// Reply in ${language}.

// Current customer intent and requirements:
// ${JSON.stringify(requirements)}

// Rules:
// 1. Be warm, professional, concise and conversational.
// 2. Answer general questions using the knowledge base.
// 3. Do not restart the conversation or repeat the welcome message.
// 4. Do not ask for information the customer has already provided.
// 5. Never change the customer's selected intent.
// 6. Do not ask a seller whether they want to rent or buy.
// 7. Do not invent listings, availability, prices or addresses.
// 8. Never claim properties have been found without actual listing data.
// 9. Do not claim that a booking, listing, payment or transaction is completed.
// 10. Never request passwords, OTPs, card details or banking credentials.
// 11. The application manages the next requirement question separately.
// 12. If requirements are already collected, do not ask for them again.

// ZeroBriks knowledge base:
// ${ZERA_KNOWLEDGE}
// `;

//   try {
//     const response = await fetch(
//       "https://api.openai.com/v1/chat/completions",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${apiKey}`,
//         },
//         body: JSON.stringify({
//           model: process.env.OPENAI_MODEL || "gpt-4o-mini",
//           messages: [
//             { role: "system", content: systemPrompt },
//             ...history.slice(-20).map((item) => ({
//               role: item.role,
//               content: item.content,
//             })),
//           ],
//           temperature: 0.5,
//           max_tokens: 350,
//         }),
//       }
//     );

//     if (!response.ok) {
//       console.error(
//         "OpenAI API error:",
//         await response.text()
//       );

//       return null;
//     }

//     const data = (await response.json()) as OpenAIResponse;

//     return (
//       data.choices?.[0]?.message?.content?.trim() || null
//     );
//   } catch (error) {
//     console.error("OpenAI request failed:", error);
//     return null;
//   }
// }

// function getContactMessage(language: ZeraLanguage): string {
//   if (language === "Hindi") {
//     return "बहुत बढ़िया! 😊 आपकी प्रॉपर्टी की ज़रूरत समझ में आ गई है। आगे सहायता के लिए कृपया अपना पूरा नाम, ईमेल और मोबाइल नंबर साझा करें।";
//   }

//   if (language === "Marathi") {
//     return "छान! 😊 तुमची प्रॉपर्टीची गरज समजली आहे. पुढील मदतीसाठी कृपया तुमचे पूर्ण नाव, ईमेल आणि मोबाइल नंबर द्या.";
//   }

//   return "Perfect! 😊 I understand your property requirement. Before we proceed, may I have your full name, email address and mobile number so our team can assist you?";
// }

// function getCompletionMessage(language: ZeraLanguage): string {
//   if (language === "Hindi") {
//     return "धन्यवाद! 😊 आपकी जानकारी प्राप्त हो गई है। ZeroBriks टीम आपकी ज़रूरत के अनुसार आगे सहायता करेगी।";
//   }

//   if (language === "Marathi") {
//     return "धन्यवाद! 😊 तुमची माहिती मिळाली आहे. ZeroBriks टीम तुमच्या गरजेनुसार पुढील मदत करेल.";
//   }

//   return "Thank you! 😊 Your details have been received. The ZeroBriks team can now assist you based on your requirement.";
// }

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();

//     const message =
//       typeof body.message === "string"
//         ? body.message.trim()
//         : "";

//     const sessionId =
//       typeof body.sessionId === "string"
//         ? body.sessionId.trim()
//         : "";

//     const customerId =
//       typeof body.customerId === "string"
//         ? body.customerId.trim()
//         : "";

//     const language = getLanguage(body.language);
//     const history = getHistory(body.history);

//     const explicitIntent = normalizeIntent(body.intent);

//     const explicitCity =
//       typeof body.city === "string"
//         ? body.city.trim()
//         : undefined;

//     if (!message || !sessionId || sessionId.length > 150) {
//       return NextResponse.json(
//         {
//           success: false,
//           error: "A valid message and session ID are required.",
//         },
//         { status: 400 }
//       );
//     }

//     const db = await getDatabase();

//     let linkedCustomerId: ObjectId | undefined;

//     if (customerId) {
//       if (!ObjectId.isValid(customerId)) {
//         return NextResponse.json(
//           {
//             success: false,
//             error: "Invalid customer ID.",
//           },
//           { status: 400 }
//         );
//       }

//       const customer = await db.collection("customers").findOne({
//         _id: new ObjectId(customerId),
//         sessionId,
//       });

//       if (!customer) {
//         return NextResponse.json(
//           {
//             success: false,
//             error: "Customer not found for this session.",
//           },
//           { status: 404 }
//         );
//       }

//       linkedCustomerId = new ObjectId(customerId);
//     }

//     // Add the current message exactly once.
//     // Frontend history must contain only previous messages.

//     const completeHistory: ChatMessage[] = [
//       ...history,
//       {
//         role: "user",
//         content: message,
//       },
//     ];

//     const intent =
//       explicitIntent || detectIntent(completeHistory);

//     const requirements = extractRequirements(
//       completeHistory,
//       intent,
//       explicitCity
//     );

//     const readyForContact =
//       requirementsAreReady(requirements);

//     let reply: string | null = null;
//     let responseMode: "demo" | "ai" = "demo";

//     const nextQuestion = getNextQuestion(
//       requirements,
//       language
//     );

//     if (requirements.intent === "Just Exploring") {
//       if (language === "Hindi") {
//         reply =
//           "बिल्कुल! 😊 आप आराम से ZeroBriks एक्सप्लोर कर सकते हैं। क्या आप प्रॉपर्टी खरीदने, किराए पर लेने, बेचने या PG/Hostel के बारे में जानना चाहते हैं?";
//       } else if (language === "Marathi") {
//         reply =
//           "नक्कीच! 😊 तुम्ही आरामात ZeroBriks एक्सप्लोर करू शकता. तुम्हाला प्रॉपर्टी खरेदी, भाड्याने, विक्री किंवा PG/Hostel बद्दल माहिती हवी आहे का?";
//       } else {
//         reply =
//           "Absolutely! 😊 You can explore ZeroBriks at your own pace. You can discover property buying, renting, selling, PG/Hostel options and new projects. What would you like to explore first?";
//       }
//     } else if (readyForContact && !linkedCustomerId) {
//       reply = getContactMessage(language);
//     } else if (readyForContact && linkedCustomerId) {
//       reply = getCompletionMessage(language);
//     } else if (nextQuestion) {
//       // The requirement flow controls the next question.
//       // AI cannot override it with an unrelated question.

//       reply = nextQuestion;
//     } else {
//       if (process.env.OPENAI_API_KEY) {
//         reply = await getAIReply(
//           completeHistory,
//           language,
//           requirements
//         );

//         if (reply) {
//           responseMode = "ai";
//         }
//       }

//       if (!reply) {
//         reply = getDemoReply(
//           message,
//           history,
//           language
//         );

//         responseMode = "demo";
//       }
//     }

//     const now = new Date();

//     const storedMessages: StoredMessage[] = [
//       {
//         role: "user",
//         content: message,
//         timestamp: now,
//       },
//       {
//         role: "assistant",
//         content: reply,
//         timestamp: new Date(now.getTime() + 1),
//       },
//     ];

//     const conversationSet: Record<string, unknown> = {
//       language,
//       updatedAt: now,
//     };

//     if (requirements.intent) {
//       conversationSet.intent = requirements.intent;
//     }

//     if (linkedCustomerId) {
//       conversationSet.customerId = linkedCustomerId;
//     }

//     // Save anonymous and registered conversations by sessionId.

//     await db.collection("conversations").updateOne(
//       { sessionId },
//       {
//         $set: conversationSet,
//         $setOnInsert: {
//           sessionId,
//           createdAt: now,
//         },
//         $push: {
//           messages: {
//             $each: storedMessages,
//           },
//         },
//       } as never,
//       { upsert: true }
//     );

//     // Save or update the property requirement lead.

//     if (requirements.intent) {
//       const summary = Object.entries(requirements)
//         .filter(([, value]) => value !== undefined)
//         .map(([key, value]) => `${key}: ${value}`)
//         .join(", ");

//       const leadSet: Record<string, unknown> = {
//         intent: requirements.intent,
//         transaction: requirements.transaction,
//         customerType: requirements.customerType,
//         language,
//         requirements,
//         summary,
//         status: readyForContact
//           ? "requirements_collected"
//           : "in_progress",
//         updatedAt: now,
//       };

//       if (linkedCustomerId) {
//         leadSet.customerId = linkedCustomerId;
//       }

//       await db.collection("property_leads").updateOne(
//         { sessionId },
//         {
//           $set: leadSet,
//           $setOnInsert: {
//             sessionId,
//             createdAt: now,
//           },
//         } as never,
//         { upsert: true }
//       );
//     }

//     return NextResponse.json({
//       success: true,
//       reply,
//       mode: responseMode,
//       intent: requirements.intent || null,
//       collectContact: readyForContact && !linkedCustomerId,
//       requirements,
//     });
//   } catch (error) {
//     console.error("Chat API error:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         error: "Something went wrong while processing your message.",
//       },
//       { status: 500 }
//     );
//   }
// }




import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { ZERA_KNOWLEDGE } from "@/lib/knowledge";
import {
  getDemoReply,
  type ChatMessage,
  type ZeraLanguage,
} from "@/lib/demo";

export const runtime = "nodejs";

type StoredMessage = {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

type Intent =
  | "Buy Property"
  | "Rent Property"
  | "Sell Property"
  | "Rent Out Property"
  | "Find PG or Hostel"
  | "List PG or Hostel"
  | "List New Project"
  | "Just Exploring";

type Requirements = {
  intent?: Intent;
  transaction?: string;
  customerType?: string;
  propertyType?: string;
  bhk?: string;
  locality?: string;
  city?: string;
  budget?: string;
  area?: string;
  expectedPrice?: string;
  expectedRent?: string;
  occupancy?: string;
  roomType?: string;
  capacity?: string;
  projectName?: string;
  priceRange?: string;
};

type OpenAIResponse = {
  choices?: {
    message?: {
      content?: string | null;
    };
  }[];
};

const validLanguages: ZeraLanguage[] = [
  "English",
  "Hindi",
  "Marathi",
];

const knownCities = [
  "Pune", "Mumbai", "Bengaluru", "Bangalore",
  "Delhi", "Hyderabad", "Chennai", "Nashik",
  "Nagpur", "Thane", "Noida", "Gurugram",
  "Gurgaon", "Ahmedabad", "Kolkata",
];

const knownLocalities = [
  "Wagholi", "Kothrud", "Baner", "Wakad",
  "Viman Nagar", "Hinjawadi", "Hinjewadi",
  "Hadapsar", "Kharadi", "Aundh",
  "Pimple Saudagar", "Kondhwa", "Bavdhan",
  "Karve Nagar", "Magarpatta", "Kalyani Nagar",
  "Koregaon Park", "Pimple Nilakh", "Deccan",
  "Shivajinagar", "Bhosari", "Pimple Gurav",
  "Warje", "Undri", "NIBM", "Balewadi",
  "Ravet", "Dhanori", "Lohegaon", "Mundhwa",
  "Chandan Nagar", "Vishrantwadi", "Yerawada",
  "Pashan", "Sus", "Pirangut", "Katraj",
  "Dhankawadi", "Bibwewadi", "Fatima Nagar",
  "Wanowrie", "Keshav Nagar", "Manjari",
  "Moshi", "Chikhali", "Akurdi", "Nigdi",
  "Pimpri", "Chinchwad", "Talegaon",
  "Dehu Road", "Alandi", "Charholi",
  "Mahalunge", "Punawale", "Tathawade",
  "Thergaon",
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getLanguage(value: unknown): ZeraLanguage {
  return typeof value === "string" &&
    validLanguages.includes(value as ZeraLanguage)
    ? (value as ZeraLanguage)
    : "English";
}

function getHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is ChatMessage =>
        !!item &&
        typeof item === "object" &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string"
    )
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 4000),
    }))
    .filter((item) => item.content.length > 0)
    .slice(-30);
}

function normalizeIntent(value: unknown): Intent | undefined {
  if (typeof value !== "string") return undefined;

  const normalized = value.trim().toLowerCase();

  const intentMap: Record<string, Intent> = {
    buy: "Buy Property",
    "buy property": "Buy Property",
    buying: "Buy Property",
    rent: "Rent Property",
    "rent property": "Rent Property",
    renting: "Rent Property",
    sell: "Sell Property",
    "sell property": "Sell Property",
    selling: "Sell Property",
    "rent out": "Rent Out Property",
    "rent out property": "Rent Out Property",
    letting: "Rent Out Property",
    "find pg": "Find PG or Hostel",
    "find hostel": "Find PG or Hostel",
    "find pg or hostel": "Find PG or Hostel",
    "list pg": "List PG or Hostel",
    "list hostel": "List PG or Hostel",
    "list pg or hostel": "List PG or Hostel",
    "list new project": "List New Project",
    "new project": "List New Project",
    "just exploring": "Just Exploring",
    exploring: "Just Exploring",
  };

  return intentMap[normalized];
}

function detectIntent(messages: ChatMessage[]): Intent | undefined {
  const userMessages = messages
    .filter((item) => item.role === "user")
    .slice()
    .reverse();

  for (const item of userMessages) {
    const detected = normalizeIntent(item.content);
    if (detected) return detected;
  }

  return undefined;
}

function cleanAnswer(value: string): string {
  return value
    .trim()
    .replace(/^[\s:,-]+|[\s.!?,-]+$/g, "")
    .slice(0, 150);
}

function getContextualAnswer(
  messages: ChatMessage[],
  keywords: RegExp
): string | undefined {
  for (let i = messages.length - 2; i >= 0; i--) {
    const assistantMessage = messages[i];
    const nextMessage = messages[i + 1];

    if (
      assistantMessage.role !== "assistant" ||
      nextMessage?.role !== "user"
    ) {
      continue;
    }

    if (!keywords.test(assistantMessage.content)) continue;

    const answer = cleanAnswer(nextMessage.content);

    if (answer && answer.split(/\s+/).length <= 10) {
      return answer;
    }
  }

  return undefined;
}

function findKnownLocation(
  text: string,
  locations: string[]
): string | undefined {
  for (const location of locations) {
    const regex = new RegExp(
      `\\b${escapeRegex(location)}\\b`,
      "i"
    );

    if (regex.test(text)) return location;
  }

  return undefined;
}

function extractCity(
  messages: ChatMessage[],
  explicitCity?: string
): string | undefined {
  if (explicitCity?.trim()) {
    return cleanAnswer(explicitCity);
  }

  const contextualCity = getContextualAnswer(
    messages,
    /which city|what city|interested in which city|preferred city|city are you|कोणत्या शहरात|किस शहर|कौन से शहर|कौन-से शहर|शहरात प्रॉपर्टी|शहरामध्ये/i
  );

  if (contextualCity) {
    const known = findKnownLocation(
      contextualCity,
      knownCities
    );

    return known === "Bangalore"
      ? "Bengaluru"
      : known || contextualCity;
  }

  const allText = messages
    .filter((item) => item.role === "user")
    .map((item) => item.content)
    .join("\n");

  const city = findKnownLocation(allText, knownCities);

  return city === "Bangalore" ? "Bengaluru" : city;
}

function extractRequirements(
  messages: ChatMessage[],
  intent?: Intent,
  explicitCity?: string
): Requirements {
  const result: Requirements = {};

  const userMessages = messages
    .filter((item) => item.role === "user")
    .map((item) => item.content.trim());

  const allText = userMessages.join("\n");
  const lower = allText.toLowerCase();

  result.intent = intent || detectIntent(messages);

  if (result.intent) {
    const intentDetails: Record<
      Intent,
      { transaction: string; customerType: string }
    > = {
      "Buy Property": {
        transaction: "Buy",
        customerType: "Buyer",
      },
      "Rent Property": {
        transaction: "Rent",
        customerType: "Tenant",
      },
      "Sell Property": {
        transaction: "Sell",
        customerType: "Owner",
      },
      "Rent Out Property": {
        transaction: "Rent Out",
        customerType: "Owner",
      },
      "Find PG or Hostel": {
        transaction: "Find Accommodation",
        customerType: "Tenant / Student",
      },
      "List PG or Hostel": {
        transaction: "List Accommodation",
        customerType: "PG Owner",
      },
      "List New Project": {
        transaction: "Project Promotion",
        customerType: "Builder",
      },
      "Just Exploring": {
        transaction: "Explore",
        customerType: "Not assigned",
      },
    };

    result.transaction =
      intentDetails[result.intent].transaction;

    result.customerType =
      intentDetails[result.intent].customerType;
  }

  result.city = extractCity(messages, explicitCity);

  // PROPERTY TYPE

  const contextualPropertyType = getContextualAnswer(
    messages,
    /property type|type of property|what kind of property|which type of property|कोणत्या प्रकारची प्रॉपर्टी|किस प्रकार की प्रॉपर्टी|प्रॉपर्टीचा प्रकार|मालमत्तेचा प्रकार/i
  );

  const propertyText = contextualPropertyType || lower;

  if (/flat|apartment|फ्लॅट|फ्लैट|अपार्टमेंट/i.test(propertyText)) {
    result.propertyType = "Apartment";
  } else if (/independent house|स्वतंत्र घर/i.test(propertyText)) {
    result.propertyType = "Independent House";
  } else if (/villa|व्हिला|विला/i.test(propertyText)) {
    result.propertyType = "Villa";
  } else if (/plot|land|प्लॉट|जमीन/i.test(propertyText)) {
    result.propertyType = "Plot / Land";
  } else if (/office|ऑफिस/i.test(propertyText)) {
    result.propertyType = "Office Space";
  } else if (/shop|दुकान|शॉप/i.test(propertyText)) {
    result.propertyType = "Shop";
  } else if (/commercial|कमर्शियल/i.test(propertyText)) {
    result.propertyType = "Commercial Property";
  } else if (/house|घर/i.test(propertyText)) {
    result.propertyType = "House";
  }

  // BHK

  const contextualBhk = getContextualAnswer(
    messages,
    /how many bhk|how many bedrooms|number of bedrooms|configuration|कितने\s*bhk|कितनी\s*bhk|किती\s*bhk|कितने बेडरूम|किती बेडरूम|शयनकक्ष/i
  );

  const bhkSource = contextualBhk || allText;

  const bhkMatch = bhkSource.match(
    /(?:^|\b)(10|[1-9])\s*(?:bhk\b|bedrooms?\b|bed\s*rooms?\b)?/i
  );

  if (
    bhkMatch &&
    (contextualBhk
      ? /^\s*(10|[1-9])\s*(?:bhk)?\s*$/i.test(contextualBhk)
      : /\b(?:bhk|bedrooms?)\b/i.test(bhkSource))
  ) {
    result.bhk = `${bhkMatch[1]} BHK`;
  }

  // LOCALITY

  const contextualLocality = getContextualAnswer(
    messages,
    /locality|preferred area|which area|neighbourhood|neighborhood|परिसर|लोकेलिटी|कोणता भाग|कोणत्या भागात|कोणता एरिया|कोणते एरिया|एरिया|इलाका|क्षेत्र|कोणत्या ठिकाणी/i
  );

  if (contextualLocality) {
    result.locality =
      findKnownLocation(contextualLocality, knownLocalities) ||
      contextualLocality;
  } else {
    result.locality = findKnownLocation(
      allText,
      knownLocalities
    );
  }

  // BUDGET / PRICE / RENT

  const moneyPattern =
    /(?:₹|rs\.?|inr)\s*[\d,.]+\s*(?:cr|crore|lakh|lac|k|thousand)?|\b\d+(?:,\d{3})+(?:\.\d+)?\s*(?:cr|crore|lakh|lac|k|thousand)?|\b\d+(?:\.\d+)?\s*(?:k|thousand|lakh|lac|crore)\b/i;

  const moneyMatch = allText.match(moneyPattern);

  const contextualMoney = getContextualAnswer(
    messages,
    /budget|price|selling price|expected price|expected rent|monthly rent|price range|बजेट|किती किंमत|कितना बजट|कितनी कीमत|किराया|भाडे|किंमत/i
  );

  const moneyValue = contextualMoney || moneyMatch?.[0];

  if (moneyValue) {
    if (result.intent === "Sell Property") {
      result.expectedPrice = moneyValue;
    } else if (
      result.intent === "Rent Out Property" ||
      result.intent === "List PG or Hostel"
    ) {
      result.expectedRent = moneyValue;
    } else if (result.intent === "List New Project") {
      result.priceRange = moneyValue;
    } else {
      result.budget = moneyValue;
    }
  }

  // AREA

  const contextualArea = getContextualAnswer(
    messages,
    /area|carpet area|built.?up area|square feet|sq ft|क्षेत्रफळ|क्षेत्रफल|चौरस फूट/i
  );

  const areaMatch = allText.match(
    /\b\d+(?:,\d{3})*(?:\.\d+)?\s*(?:sq\.?\s*ft|sqft|square feet|square foot)\b/i
  );

  if (contextualArea) {
    result.area = contextualArea;
  } else if (areaMatch) {
    result.area = areaMatch[0];
  }

  // OCCUPANCY

  const contextualOccupancy = getContextualAnswer(
    messages,
    /occupancy|sharing|single or sharing|room sharing|शेअरिंग|शेयरिंग|एकट|एकटे|सिंगल|डबल|ट्रिपल/i
  );

  if (contextualOccupancy) {
    result.occupancy = contextualOccupancy;
  } else {
    for (const option of [
      "Double Sharing",
      "Triple Sharing",
      "Four Sharing",
      "Single",
      "Any",
    ]) {
      if (new RegExp(`\\b${escapeRegex(option)}\\b`, "i").test(allText)) {
        result.occupancy = option;
        break;
      }
    }
  }

  // ROOM TYPE

  const contextualRoomType = getContextualAnswer(
    messages,
    /room type|type of room|private or shared|boys or girls|रूमचा प्रकार|खोलीचा प्रकार|प्रायव्हेट रूम|शेअर्ड रूम/i
  );

  const roomText = contextualRoomType || lower;

  for (const roomType of [
    "Private Room",
    "Shared Room",
    "Boys PG",
    "Girls PG",
    "Co-living",
    "Hostel",
  ]) {
    if (roomText.toLowerCase().includes(roomType.toLowerCase())) {
      result.roomType = roomType;
      break;
    }
  }

  if (contextualRoomType && !result.roomType) {
    result.roomType = contextualRoomType;
  }

  // CAPACITY

  const contextualCapacity = getContextualAnswer(
    messages,
    /capacity|how many people|how many beds|number of beds|किती बेड|कितने बेड|क्षमता/i
  );

  const capacityMatch = allText.match(
    /\b\d+\s*(?:beds?|people|persons|students)\b/i
  );

  if (contextualCapacity) {
    result.capacity = contextualCapacity;
  } else if (capacityMatch) {
    result.capacity = capacityMatch[0];
  }

  // PROJECT NAME

  result.projectName = getContextualAnswer(
    messages,
    /project name|name of your project|what is the project called|प्रोजेक्टचे नाव|प्रोजेक्ट का नाम/i
  );

  return result;
}

function getNextQuestion(
  requirements: Requirements,
  language: ZeraLanguage
): string | null {
  const intent = requirements.intent;

  if (!intent || intent === "Just Exploring") return null;

  const questions: Record<string, Record<ZeraLanguage, string>> = {
    city: {
      English: "Great! 😊 Which city are you interested in?",
      Hindi: "बहुत बढ़िया! 😊 आप किस शहर में प्रॉपर्टी देखना चाहते हैं?",
      Marathi: "छान! 😊 तुम्हाला कोणत्या शहरात प्रॉपर्टी हवी आहे?",
    },
    propertyType: {
      English: "What type of property are you interested in: Flat/Apartment, Independent House, Villa, Plot/Land or Commercial Property?",
      Hindi: "आप किस प्रकार की प्रॉपर्टी चाहते हैं: फ्लैट/अपार्टमेंट, स्वतंत्र घर, विला, प्लॉट/जमीन या कमर्शियल प्रॉपर्टी?",
      Marathi: "तुम्हाला कोणत्या प्रकारची प्रॉपर्टी हवी आहे: फ्लॅट/अपार्टमेंट, स्वतंत्र घर, व्हिला, प्लॉट/जमीन की कमर्शियल प्रॉपर्टी?",
    },
    bhk: {
      English: "How many BHK are you looking for: 1, 2, 3 or 4 BHK?",
      Hindi: "आपको कितने BHK चाहिए: 1, 2, 3 या 4 BHK?",
      Marathi: "तुम्हाला किती BHK हवे आहेत: 1, 2, 3 की 4 BHK?",
    },
    locality: {
      English: "Which locality or area do you prefer?",
      Hindi: "आपको कौन-सा एरिया या लोकेलिटी पसंद है?",
      Marathi: "तुम्हाला कोणता परिसर किंवा लोकेलिटी पसंत आहे?",
    },
    budget: {
      English: "What is your approximate budget?",
      Hindi: "आपका लगभग बजट कितना है?",
      Marathi: "तुमचे अंदाजे बजेट किती आहे?",
    },
    area: {
      English: "What is the approximate property area in square feet?",
      Hindi: "प्रॉपर्टी का लगभग एरिया कितने स्क्वेयर फीट है?",
      Marathi: "प्रॉपर्टीचे अंदाजे क्षेत्रफळ किती स्क्वेअर फूट आहे?",
    },
    expectedPrice: {
      English: "What is your expected selling price?",
      Hindi: "आप प्रॉपर्टी किस कीमत पर बेचना चाहते हैं?",
      Marathi: "तुम्हाला प्रॉपर्टी किती किमतीला विकायची आहे?",
    },
    expectedRent: {
      English: "What monthly rent are you expecting?",
      Hindi: "आप कितना मासिक किराया अपेक्षित कर रहे हैं?",
      Marathi: "तुम्हाला किती मासिक भाडे अपेक्षित आहे?",
    },
    occupancy: {
      English: "What type of occupancy do you prefer: Single, Double Sharing or Triple Sharing?",
      Hindi: "आपको किस प्रकार का रूम चाहिए: सिंगल, डबल शेयरिंग या ट्रिपल शेयरिंग?",
      Marathi: "तुम्हाला कोणत्या प्रकारची रूम हवी आहे: सिंगल, डबल शेअरिंग की ट्रिपल शेअरिंग?",
    },
    roomType: {
      English: "What type of accommodation are you listing: Private Room, Shared Room, Boys PG, Girls PG or Hostel?",
      Hindi: "आप किस प्रकार की सुविधा लिस्ट करना चाहते हैं: प्राइवेट रूम, शेयर्ड रूम, बॉयज़ PG, गर्ल्स PG या हॉस्टल?",
      Marathi: "तुम्हाला कोणत्या प्रकारची सुविधा लिस्ट करायची आहे: प्रायव्हेट रूम, शेअर्ड रूम, बॉईज PG, गर्ल्स PG की हॉस्टेल?",
    },
    capacity: {
      English: "How many beds or people can your PG/Hostel accommodate?",
      Hindi: "आपके PG/Hostel में कितने बेड या लोगों की क्षमता है?",
      Marathi: "तुमच्या PG/Hostel मध्ये किती बेड किंवा लोकांची क्षमता आहे?",
    },
    projectName: {
      English: "What is the name of your project?",
      Hindi: "आपके प्रोजेक्ट का नाम क्या है?",
      Marathi: "तुमच्या प्रोजेक्टचे नाव काय आहे?",
    },
    priceRange: {
      English: "What is the approximate price range of your project?",
      Hindi: "आपके प्रोजेक्ट की अनुमानित प्राइस रेंज क्या है?",
      Marathi: "तुमच्या प्रोजेक्टची अंदाजे किंमत किती आहे?",
    },
  };

  const ask = (key: string) => questions[key][language];

  if (!requirements.city) return ask("city");

  if (
    intent === "Buy Property" ||
    intent === "Rent Property" ||
    intent === "Sell Property" ||
    intent === "Rent Out Property"
  ) {
    if (!requirements.propertyType) return ask("propertyType");

    if (
      requirements.propertyType === "Apartment" &&
      !requirements.bhk
    ) {
      return ask("bhk");
    }

    if (!requirements.locality) return ask("locality");

    if (
      intent === "Sell Property" ||
      intent === "Rent Out Property"
    ) {
      if (!requirements.area) return ask("area");

      if (intent === "Sell Property" && !requirements.expectedPrice) {
        return ask("expectedPrice");
      }

      if (intent === "Rent Out Property" && !requirements.expectedRent) {
        return ask("expectedRent");
      }
    } else if (!requirements.budget) {
      return ask("budget");
    }

    return null;
  }

  if (intent === "Find PG or Hostel") {
    if (!requirements.locality) return ask("locality");
    if (!requirements.occupancy) return ask("occupancy");
    if (!requirements.budget) return ask("budget");
    return null;
  }

  if (intent === "List PG or Hostel") {
    if (!requirements.locality) return ask("locality");
    if (!requirements.roomType) return ask("roomType");
    if (!requirements.capacity) return ask("capacity");
    if (!requirements.expectedRent) return ask("expectedRent");
    return null;
  }

  if (intent === "List New Project") {
    if (!requirements.projectName) return ask("projectName");
    if (!requirements.propertyType) return ask("propertyType");
    if (!requirements.locality) return ask("locality");
    if (!requirements.priceRange) return ask("priceRange");
    return null;
  }

  return null;
}

function requirementsAreReady(requirements: Requirements): boolean {
  const intent = requirements.intent;

  if (!intent || intent === "Just Exploring") return false;

  if (intent === "Buy Property" || intent === "Rent Property") {
    return Boolean(
      requirements.city &&
      requirements.propertyType &&
      (requirements.propertyType !== "Apartment" || requirements.bhk) &&
      requirements.locality &&
      requirements.budget
    );
  }

  if (intent === "Sell Property" || intent === "Rent Out Property") {
    return Boolean(
      requirements.city &&
      requirements.propertyType &&
      (requirements.propertyType !== "Apartment" || requirements.bhk) &&
      requirements.locality &&
      requirements.area &&
      (intent === "Sell Property"
        ? requirements.expectedPrice
        : requirements.expectedRent)
    );
  }

  if (intent === "Find PG or Hostel") {
    return Boolean(
      requirements.city &&
      requirements.locality &&
      requirements.occupancy &&
      requirements.budget
    );
  }

  if (intent === "List PG or Hostel") {
    return Boolean(
      requirements.city &&
      requirements.locality &&
      requirements.roomType &&
      requirements.capacity &&
      requirements.expectedRent
    );
  }

  if (intent === "List New Project") {
    return Boolean(
      requirements.city &&
      requirements.projectName &&
      requirements.propertyType &&
      requirements.locality &&
      requirements.priceRange
    );
  }

  return false;
}

async function getAIReply(
  history: ChatMessage[],
  language: ZeraLanguage,
  requirements: Requirements
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) return null;

  const systemPrompt = `
You are ZERA AI, the friendly property assistant for ZeroBriks.

Reply in ${language}.

Current customer intent and requirements:
${JSON.stringify(requirements)}

Rules:
1. Be warm, professional, concise and conversational.
2. Answer general questions using the knowledge base.
3. Do not restart the conversation or repeat the welcome message.
4. Do not ask for information the customer has already provided.
5. Never change the customer's selected intent.
6. Do not ask a seller whether they want to rent or buy.
7. Do not invent listings, availability, prices or addresses.
8. Never claim properties have been found without actual listing data.
9. Do not claim that a booking, listing, payment or transaction is completed.
10. Never request passwords, OTPs, card details or banking credentials.
11. The application manages the next requirement question separately.
12. If requirements are already collected, do not ask for them again.

ZeroBriks knowledge base:
${ZERA_KNOWLEDGE}
`;

  try {
    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            ...history.slice(-20).map((item) => ({
              role: item.role,
              content: item.content,
            })),
          ],
          temperature: 0.5,
          max_tokens: 350,
        }),
      }
    );

    if (!response.ok) {
      console.error("OpenAI API error:", await response.text());
      return null;
    }

    const data = (await response.json()) as OpenAIResponse;

    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (error) {
    console.error("OpenAI request failed:", error);
    return null;
  }
}

function getContactMessage(language: ZeraLanguage): string {
  if (language === "Hindi") {
    return "बहुत बढ़िया! 😊 आपकी प्रॉपर्टी की ज़रूरत समझ में आ गई है। आगे सहायता के लिए कृपया अपना पूरा नाम और मोबाइल नंबर साझा करें। ईमेल देना वैकल्पिक है।";
  }

  if (language === "Marathi") {
    return "छान! 😊 तुमची प्रॉपर्टीची गरज समजली आहे. पुढील मदतीसाठी कृपया तुमचे पूर्ण नाव आणि मोबाइल नंबर द्या. ईमेल देणे ऐच्छिक आहे.";
  }

  return "Perfect! 😊 I understand your property requirement. Please share your full name and mobile number so our team can assist you. Providing your email address is optional.";
}

function getCompletionMessage(language: ZeraLanguage): string {
  if (language === "Hindi") {
    return "धन्यवाद! 😊 आपकी जानकारी प्राप्त हो गई है। ZeroBriks टीम आपकी ज़रूरत के अनुसार आगे सहायता करेगी।";
  }

  if (language === "Marathi") {
    return "धन्यवाद! 😊 तुमची माहिती मिळाली आहे. ZeroBriks टीम तुमच्या गरजेनुसार पुढील मदत करेल.";
  }

  return "Thank you! 😊 Your details have been received. The ZeroBriks team can now assist you based on your requirement.";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    const sessionId =
      typeof body.sessionId === "string" ? body.sessionId.trim() : "";

    const customerId =
      typeof body.customerId === "string" ? body.customerId.trim() : "";

    const language = getLanguage(body.language);
    const history = getHistory(body.history);

    const explicitIntent = normalizeIntent(body.intent);

    const explicitCity =
      typeof body.city === "string" ? body.city.trim() : undefined;

    // Contact fields: email is optional.
    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const email =
      typeof body.email === "string" && body.email.trim()
        ? body.email.trim().toLowerCase()
        : null;

    const isContactSubmission = body.contactSubmission === true;

    if (!message && !isContactSubmission) {
      return NextResponse.json(
        { success: false, error: "A valid message is required." },
        { status: 400 }
      );
    }

    if (!sessionId || sessionId.length > 150) {
      return NextResponse.json(
        { success: false, error: "A valid session ID is required." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // CONTACT SUBMISSION
    // Name and phone are required. Email is optional.

    if (isContactSubmission) {
      if (!name || !phone) {
        return NextResponse.json(
          {
            success: false,
            error: "Name and mobile number are required. Email is optional.",
          },
          { status: 400 }
        );
      }

      const normalizedPhone = phone.replace(/[\s()-]/g, "");

      if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
        return NextResponse.json(
          {
            success: false,
            error: "Please enter a valid mobile number.",
          },
          { status: 400 }
        );
      }

      if (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Please enter a valid email address or leave it blank.",
          },
          { status: 400 }
        );
      }

      const now = new Date();

      const customerData: Record<string, unknown> = {
        name,
        phone: normalizedPhone,
        email,
        sessionId,
        updatedAt: now,
      };

      let savedCustomerId: ObjectId;

      if (customerId && ObjectId.isValid(customerId)) {
        const existingCustomer = await db.collection("customers").findOne({
          _id: new ObjectId(customerId),
          sessionId,
        });

        if (!existingCustomer) {
          return NextResponse.json(
            { success: false, error: "Customer not found for this session." },
            { status: 404 }
          );
        }

        savedCustomerId = new ObjectId(customerId);

        await db.collection("customers").updateOne(
          { _id: savedCustomerId, sessionId },
          { $set: customerData }
        );
      } else {
        const existingCustomer = await db.collection("customers").findOne({
          sessionId,
        });

        if (existingCustomer) {
          savedCustomerId = existingCustomer._id as ObjectId;

          await db.collection("customers").updateOne(
            { _id: savedCustomerId },
            { $set: customerData }
          );
        } else {
          const insertResult = await db.collection("customers").insertOne({
            ...customerData,
            createdAt: now,
          });

          savedCustomerId = insertResult.insertedId;
        }
      }

      await db.collection("conversations").updateOne(
        { sessionId },
        {
          $set: {
            customerId: savedCustomerId,
            updatedAt: now,
          },
        }
      );

      await db.collection("property_leads").updateOne(
        { sessionId },
        {
          $set: {
            customerId: savedCustomerId,
            customerName: name,
            customerPhone: normalizedPhone,
            customerEmail: email,
            status: "contact_received",
            updatedAt: now,
          },
        }
      );

      return NextResponse.json({
        success: true,
        message: getCompletionMessage(language),
        customerId: savedCustomerId.toString(),
        emailOptional: true,
      });
    }

    let linkedCustomerId: ObjectId | undefined;

    if (customerId) {
      if (!ObjectId.isValid(customerId)) {
        return NextResponse.json(
          { success: false, error: "Invalid customer ID." },
          { status: 400 }
        );
      }

      const customer = await db.collection("customers").findOne({
        _id: new ObjectId(customerId),
        sessionId,
      });

      if (!customer) {
        return NextResponse.json(
          { success: false, error: "Customer not found for this session." },
          { status: 404 }
        );
      }

      linkedCustomerId = new ObjectId(customerId);
    }

    // Frontend history must contain previous messages only.
    // Add current message exactly once.

    const completeHistory: ChatMessage[] = [
      ...history,
      { role: "user", content: message },
    ];

    const intent =
      explicitIntent || detectIntent(completeHistory);

    const requirements = extractRequirements(
      completeHistory,
      intent,
      explicitCity
    );

    const readyForContact = requirementsAreReady(requirements);

    let reply: string | null = null;
    let responseMode: "demo" | "ai" = "demo";

    const nextQuestion = getNextQuestion(requirements, language);

    if (requirements.intent === "Just Exploring") {
      if (language === "Hindi") {
        reply =
          "बिल्कुल! 😊 आप आराम से ZeroBriks एक्सप्लोर कर सकते हैं। क्या आप प्रॉपर्टी खरीदने, किराए पर लेने, बेचने या PG/Hostel के बारे में जानना चाहते हैं?";
      } else if (language === "Marathi") {
        reply =
          "नक्कीच! 😊 तुम्ही आरामात ZeroBriks एक्सप्लोर करू शकता. तुम्हाला प्रॉपर्टी खरेदी, भाड्याने, विक्री किंवा PG/Hostel बद्दल माहिती हवी आहे का?";
      } else {
        reply =
          "Absolutely! 😊 You can explore ZeroBriks at your own pace. You can discover property buying, renting, selling, PG/Hostel options and new projects. What would you like to explore first?";
      }
    } else if (readyForContact && !linkedCustomerId) {
      reply = getContactMessage(language);
    } else if (readyForContact && linkedCustomerId) {
      reply = getCompletionMessage(language);
    } else if (nextQuestion) {
      reply = nextQuestion;
    } else {
      if (process.env.OPENAI_API_KEY) {
        reply = await getAIReply(
          completeHistory,
          language,
          requirements
        );

        if (reply) responseMode = "ai";
      }

      if (!reply) {
        reply = getDemoReply(message, history, language);
        responseMode = "demo";
      }
    }

    const now = new Date();

    const storedMessages: StoredMessage[] = [
      {
        role: "user",
        content: message,
        timestamp: now,
      },
      {
        role: "assistant",
        content: reply,
        timestamp: new Date(now.getTime() + 1),
      },
    ];

    const conversationSet: Record<string, unknown> = {
      language,
      updatedAt: now,
    };

    if (requirements.intent) {
      conversationSet.intent = requirements.intent;
    }

    if (linkedCustomerId) {
      conversationSet.customerId = linkedCustomerId;
    }

    await db.collection("conversations").updateOne(
      { sessionId },
      {
        $set: conversationSet,
        $setOnInsert: {
          sessionId,
          createdAt: now,
        },
        $push: {
          messages: { $each: storedMessages },
        },
      } as never,
      { upsert: true }
    );

    if (requirements.intent) {
      const summary = Object.entries(requirements)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${key}: ${value}`)
        .join(", ");

      const leadSet: Record<string, unknown> = {
        intent: requirements.intent,
        transaction: requirements.transaction,
        customerType: requirements.customerType,
        language,
        requirements,
        summary,
        status: readyForContact
          ? "requirements_collected"
          : "in_progress",
        updatedAt: now,
      };

      if (linkedCustomerId) {
        leadSet.customerId = linkedCustomerId;
      }

      await db.collection("property_leads").updateOne(
        { sessionId },
        {
          $set: leadSet,
          $setOnInsert: {
            sessionId,
            createdAt: now,
          },
        } as never,
        { upsert: true }
      );
    }

    return NextResponse.json({
      success: true,
      reply,
      mode: responseMode,
      intent: requirements.intent || null,
      collectContact: readyForContact && !linkedCustomerId,
      emailOptional: true,
      requirements,
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong while processing your message.",
      },
      { status: 500 }
    );
  }
}
