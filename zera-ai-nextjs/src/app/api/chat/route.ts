
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { ZERA_KNOWLEDGE } from "@/lib/knowledge";

import {
  getDemoReply,
  isPropertySearchConversation,
  type ChatMessage,
  type ZeraLanguage,
} from "@/lib/demo";

export const runtime = "nodejs";

type StoredMessage = {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

type ConversationDocument = {
  sessionId: string;
  customerId?: ObjectId;
  language: ZeraLanguage;
  messages?: StoredMessage[];
  createdAt: Date;
  updatedAt: Date;
};

type PropertySummary = {
  transaction?: string;
  propertyType?: string;
  bhk?: string;
  locality?: string;
  city?: string;
  budget?: string;
};

type OpenAIResponse = {
  choices?: {
    message?: {
      content?: string | null;
    };
  }[];
  error?: {
    message?: string;
  };
};

const validLanguages: ZeraLanguage[] = [
  "English",
  "Hindi",
  "Marathi",
];

function getLanguage(value: unknown): ZeraLanguage {
  if (
    typeof value === "string" &&
    validLanguages.includes(value as ZeraLanguage)
  ) {
    return value as ZeraLanguage;
  }

  return "English";
}

function getHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is ChatMessage =>
        item !== null &&
        typeof item === "object" &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string"
    )
    .map((item) => ({
      role: item.role,
      content: item.content,
    }));
}

function isLearningQuestion(message: string): boolean {
  const normalized = message.toLowerCase().trim();

  const patterns = [
    /^how\s+(does|do|can)\s+(zerobriks|this|it)?\s*work\??$/,
    /^how\s+does\s+it\s+works?\??$/,
    /^how\s+it\s+works?\??$/,
    /^what\s+is\s+zerobriks\??$/,
    /^about\s+zerobriks\??$/,
    /^tell\s+me\s+about\s+zerobriks\??$/,
    /^explain\s+zerobriks\??$/,
    /^what\s+does\s+zerobriks\s+do\??$/,
  ];

  return patterns.some((pattern) => pattern.test(normalized));
}

function isDirectPropertySearch(message: string): boolean {
  const normalized = message.toLowerCase().trim();

  const hasBhk =
    /\b[1-10]\s*(?:bhk|bedroom|bedrooms|bed)\b/i.test(normalized);

  const hasTransaction =
    /\b(rent|rental|buy|purchase|sale|for\s+rent|for\s+sale)\b/i.test(
      normalized
    );

  const hasPropertyType =
    /\b(flat|apartment|house|villa|plot|office|shop|commercial)\b/i.test(
      normalized
    );

  if (hasBhk && hasTransaction) {
    return true;
  }

  if (hasPropertyType && hasTransaction) {
    return true;
  }

  return false;
}

function isExplicitOwnerListingMessage(message: string): boolean {
  const normalized = message.toLowerCase().trim();

  const patterns = [
    /\bi\s+want\s+to\s+(sell|rent\s+out|list)\b/,
    /\bi\s+would\s+like\s+to\s+(sell|rent\s+out|list)\b/,
    /\bi\s+need\s+to\s+(sell|rent\s+out|list)\b/,
    /\bi\s+am\s+an?\s+(owner|landlord)\b/,
    /\bi\s+have\s+a\s+property\s+to\s+(sell|rent)\b/,
    /\b(list|sell|rent\s+out)\s+my\s+(property|flat|house|apartment|home)\b/,
    /\bmy\s+(property|flat|house|apartment|home)\s+is\s+for\s+(sale|rent)\b/,
    /\bpost\s+my\s+(property|flat|house|apartment)\b/,
  ];

  return patterns.some((pattern) => pattern.test(normalized));
}

function shouldUseDemoFlow(
  message: string,
  history: ChatMessage[]
): boolean {
  if (isLearningQuestion(message)) {
    return true;
  }

  if (isDirectPropertySearch(message)) {
    return true;
  }

  if (isExplicitOwnerListingMessage(message)) {
    return true;
  }

  if (isPropertySearchConversation(message, history)) {
    return true;
  }

  return false;
}

function extractPropertySummary(
  messages: ChatMessage[]
): PropertySummary {
  const fullText = messages
    .map((message) => message.content)
    .join("\n");

  const summary: PropertySummary = {};

  const transactionMatch = fullText.match(
    /\b(rent|rental|buy|purchase|sale)\b/i
  );

  if (transactionMatch) {
    const value = transactionMatch[1].toLowerCase();

    summary.transaction =
      value === "rental" ? "Rent" :
      value === "purchase" || value === "sale" ? "Buy" :
      value.charAt(0).toUpperCase() + value.slice(1);
  }

  const bhkMatch = fullText.match(
    /\b([1-10])\s*(?:bhk|bedroom|bedrooms)\b/i
  );

  if (bhkMatch) {
    summary.bhk = `${bhkMatch[1]} BHK`;
    summary.propertyType = "Apartment";
  }

  const propertyTypeMatch = fullText.match(
    /\b(apartment|flat|villa|house|plot|office|shop|commercial)\b/i
  );

  if (propertyTypeMatch) {
    const value = propertyTypeMatch[1].toLowerCase();

    summary.propertyType =
      value === "flat" ? "Apartment" :
      value.charAt(0).toUpperCase() + value.slice(1);
  }

  const cityMatch = fullText.match(
    /\b(Pune|Mumbai|Bangalore|Bengaluru|Delhi|Hyderabad|Chennai|Nashik)\b/i
  );

  if (cityMatch) {
    summary.city =
      cityMatch[1].charAt(0).toUpperCase() +
      cityMatch[1].slice(1).toLowerCase();
  }

  const localityMatch = fullText.match(
    /\b(?:in|at|near)\s+([A-Za-z][A-Za-z\s-]{1,35})/i
  );

  if (localityMatch) {
    const locality = localityMatch[1]
      .trim()
      .split(/\s+/)
      .slice(0, 4)
      .join(" ");

    if (
      !/^(pune|mumbai|bangalore|bengaluru|delhi|hyderabad|chennai|nashik)$/i.test(
        locality
      )
    ) {
      summary.locality = locality;
    }
  }

  const budgetMatch = fullText.match(
    /(?:₹|rs\.?|inr)\s*[\d,.]+\s*(?:cr|crore|lakh|lac|k|thousand)?/i
  );

  if (budgetMatch) {
    summary.budget = budgetMatch[0].trim();
  }

  return summary;
}

async function getOpenAIReply(
  message: string,
  history: ChatMessage[],
  language: ZeraLanguage
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return null;
  }

  const systemPrompt = `
You are ZERA, the AI property assistant for Zerobriks.

Your role is to help users understand Zerobriks, search for properties,
list properties, understand membership, verification, and get support.

IMPORTANT RULES:

1. Understand and answer the user's actual latest question.
2. Always consider the conversation history for context.
3. Do not repeat the same welcome message unnecessarily.
4. Do not assume that the user wants to list a property just because
   an earlier assistant message discussed property listing.
5. Only treat someone as an owner who wants to list a property when
   the user explicitly expresses that intention.
6. If the user asks "How does it work?", explain how Zerobriks works.
   Do not ask whether they want to sell or rent their property.
7. If the user says something like "2 BHK for rent", understand
   that they are looking for a rental property.
8. Ask relevant follow-up questions when property requirements
   are incomplete, such as city, locality, budget, and property type.
9. Never claim that you found available properties unless actual
   property listing data has been provided to you.
10. Do not invent property prices, addresses, availability, or listings.
11. Keep responses friendly, professional, and concise.
12. Reply in the language selected by the user.

Selected language: ${language}

ZEROBRIKS KNOWLEDGE BASE:

${ZERA_KNOWLEDGE}
`;

  const messages = [
    {
      role: "system",
      content: systemPrompt,
    },
    ...history.slice(-20).map((item) => ({
      role: item.role,
      content: item.content,
    })),
    {
      role: "user",
      content: message,
    },
  ];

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
          messages,
          temperature: 0.5,
          max_tokens: 700,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API error:", errorText);
      return null;
    }

    const data = (await response.json()) as OpenAIResponse;

    const reply = data.choices?.[0]?.message?.content?.trim();

    return reply || null;
  } catch (error) {
    console.error("OpenAI request failed:", error);
    return null;
  }
}

async function saveConversationTurn(
  db: Awaited<ReturnType<typeof getDatabase>>,
  sessionId: string,
  customerId: ObjectId,
  language: ZeraLanguage,
  userMessage: string,
  assistantReply: string,
  history: ChatMessage[]
) {
  const now = new Date();

  const messages: StoredMessage[] = [
    {
      role: "user",
      content: userMessage,
      timestamp: now,
    },
    {
      role: "assistant",
      content: assistantReply,
      timestamp: new Date(now.getTime() + 1),
    },
  ];

  const conversations = db.collection<ConversationDocument>(
    "conversations"
  );

  await conversations.updateOne(
    { sessionId },
    {
      $set: {
        customerId,
        language,
        updatedAt: now,
      },
      $setOnInsert: {
        sessionId,
        createdAt: now,
      },
      $push: {
        messages: {
          $each: messages,
        },
      },
    },
    { upsert: true }
  );

  const allMessages: ChatMessage[] = [
    ...history,
    {
      role: "user",
      content: userMessage,
    },
    {
      role: "assistant",
      content: assistantReply,
    },
  ];

  const requirements = extractPropertySummary(allMessages);

  if (Object.keys(requirements).length > 0) {
    const propertyLeads = db.collection("property_leads");

    await propertyLeads.updateOne(
      { sessionId },
      {
        $set: {
          customerId,
          language,
          requirements,
          summary: Object.entries(requirements)
            .map(([key, value]) => `${key}: ${value}`)
            .join(", "),
          status: "requirements_collected",
          updatedAt: now,
        },
        $setOnInsert: {
          sessionId,
          createdAt: now,
        },
      },
      { upsert: true }
    );
  }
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

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          error: "Message is required.",
        },
        { status: 400 }
      );
    }

    if (!sessionId || !customerId) {
      return NextResponse.json(
        {
          success: false,
          error: "Session ID and customer ID are required.",
        },
        { status: 400 }
      );
    }

    if (!ObjectId.isValid(customerId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid customer ID.",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const customers = db.collection("customers");

    const customer = await customers.findOne({
      _id: new ObjectId(customerId),
      sessionId,
    });

    if (!customer) {
      return NextResponse.json(
        {
          success: false,
          error: "Customer not found for this session.",
        },
        { status: 404 }
      );
    }

    let assistantReply = "";
    let responseMode: "demo" | "ai" = "demo";

    if (shouldUseDemoFlow(message, history)) {
      assistantReply = getDemoReply(message, history, language);
      responseMode = "demo";
    } else {
      const openAIReply = await getOpenAIReply(
        message,
        history,
        language
      );

      if (openAIReply) {
        assistantReply = openAIReply;
        responseMode = "ai";
      } else {
        assistantReply = getDemoReply(message, history, language);
        responseMode = "demo";
      }
    }

    await saveConversationTurn(
      db,
      sessionId,
      new ObjectId(customerId),
      language,
      message,
      assistantReply,
      history
    );

    return NextResponse.json({
      success: true,
      reply: assistantReply,
      mode: responseMode,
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











// import { NextRequest, NextResponse } from "next/server";
// import { ObjectId, type UpdateFilter } from "mongodb";
// import { getDatabase } from "@/lib/mongodb";
// import { ZERA_KNOWLEDGE } from "@/lib/knowledge";

// import {
//   getDemoReply,
//   isPropertySearchConversation,
//   type ChatMessage,
//   type ZeraLanguage,
// } from "@/lib/demo";

// export const runtime = "nodejs";

// const validLanguages: ZeraLanguage[] = [
//   "English",
//   "Hindi",
//   "Marathi",
// ];

// type ConversationDocument = {
//   sessionId: string;
//   customerId?: ObjectId;
//   language?: ZeraLanguage;
//   messages?: {
//     role: "user" | "assistant";
//     content: string;
//     timestamp: Date;
//   }[];
//   createdAt?: Date;
//   updatedAt?: Date;
// };

// type OpenAIResponse = {
//   error?: {
//     message?: string;
//     type?: string;
//     code?: string;
//   };
//   choices?: {
//     message?: {
//       content?: unknown;
//     };
//   }[];
// };

// // --------------------------------------------------
// // LANGUAGE
// // --------------------------------------------------

// function getLanguage(value: unknown): ZeraLanguage {
//   if (
//     typeof value === "string" &&
//     validLanguages.includes(value as ZeraLanguage)
//   ) {
//     return value as ZeraLanguage;
//   }

//   return "English";
// }

// // --------------------------------------------------
// // CHAT HISTORY
// // --------------------------------------------------

// function getHistory(value: unknown): ChatMessage[] {
//   if (!Array.isArray(value)) return [];

//   return value
//     .filter(
//       (item): item is ChatMessage =>
//         item !== null &&
//         typeof item === "object" &&
//         ["user", "assistant"].includes(item.role) &&
//         typeof item.content === "string"
//     )
//     .map(item => ({
//       role: item.role,
//       content: item.content.slice(0, 4000),
//     }))
//     .slice(-20);
// }

// // --------------------------------------------------
// // PROPERTY REQUIREMENT SUMMARY
// // --------------------------------------------------

// function extractPropertySummary(reply: string) {
//   if (!/requirement summary|your requirements|summary/i.test(reply)) {
//     return null;
//   }

//   const getValue = (label: string) => {
//     const match = reply.match(
//       new RegExp(`(?:^|\\n)\\s*${label}\\s*:\\s*(.+)`, "i")
//     );

//     return match?.[1]?.trim() || "";
//   };

//   const requirements = {
//     transaction: getValue("Transaction"),
//     propertyType: getValue("Property Type") || getValue("Property"),
//     bhk: getValue("BHK"),
//     locality: getValue("Locality"),
//     city: getValue("City"),
//     budget: getValue("Budget"),
//   };

//   const hasData = Object.values(requirements).some(Boolean);

//   return hasData ? requirements : null;
// }

// // --------------------------------------------------
// // OPENAI API REQUEST
// // --------------------------------------------------

// async function getOpenAIReply(params: {
//   apiKey: string;
//   model: string;
//   messages: {
//     role: "system" | "user" | "assistant";
//     content: string;
//   }[];
// }): Promise<string | null> {
//   try {
//     const response = await fetch(
//       "https://api.openai.com/v1/chat/completions",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${params.apiKey}`,
//         },
//         body: JSON.stringify({
//           model: params.model,
//           temperature: 0.2,
//           presence_penalty: 0.2,
//           messages: params.messages,
//         }),
//       }
//     );

//     const responseText = await response.text();

//     let data: OpenAIResponse = {};

//     try {
//       data = JSON.parse(responseText) as OpenAIResponse;
//     } catch {
//       console.error(
//         "OpenAI returned an invalid JSON response:",
//         response.status,
//         responseText.slice(0, 1000)
//       );

//       return null;
//     }

//     if (!response.ok) {
//       console.error("OpenAI API request failed:", {
//         status: response.status,
//         message: data.error?.message || response.statusText,
//         type: data.error?.type,
//         code: data.error?.code,
//       });

//       return null;
//     }

//     const answer = data.choices?.[0]?.message?.content;

//     if (typeof answer !== "string" || !answer.trim()) {
//       console.error(
//         "OpenAI returned an empty or invalid assistant response."
//       );

//       return null;
//     }

//     return answer.trim();
//   } catch (error) {
//     console.error("OpenAI connection error:", error);

//     return null;
//   }
// }

// // --------------------------------------------------
// // SAVE CONVERSATION AND PROPERTY REQUIREMENTS
// // --------------------------------------------------

// async function saveConversationTurn(params: {
//   sessionId: string;
//   customerId: string;
//   language: ZeraLanguage;
//   userMessage: string;
//   assistantReply: string;
// }) {
//   const db = await getDatabase();

//   const conversations =
//     db.collection<ConversationDocument>("conversations");

//   const propertyLeads = db.collection("property_leads");

//   const {
//     sessionId,
//     customerId,
//     language,
//     userMessage,
//     assistantReply,
//   } = params;

//   if (!ObjectId.isValid(customerId)) {
//     throw new Error("Invalid customer ID.");
//   }

//   const customerObjectId = new ObjectId(customerId);
//   const currentTime = new Date();

//   const messages: NonNullable<
//     ConversationDocument["messages"]
//   > = [
//     {
//       role: "user",
//       content: userMessage,
//       timestamp: currentTime,
//     },
//     {
//       role: "assistant",
//       content: assistantReply,
//       timestamp: currentTime,
//     },
//   ];

//   const conversationUpdate: UpdateFilter<ConversationDocument> = {
//     $set: {
//       customerId: customerObjectId,
//       language,
//       updatedAt: currentTime,
//     },
//     $setOnInsert: {
//       sessionId,
//       createdAt: currentTime,
//     },
//     $push: {
//       messages: {
//         $each: messages,
//       },
//     },
//   };

//   await conversations.updateOne(
//     { sessionId },
//     conversationUpdate,
//     { upsert: true }
//   );

//   // Save structured property requirements when a summary is generated.
//   const requirements = extractPropertySummary(assistantReply);

//   if (requirements) {
//     await propertyLeads.updateOne(
//       { sessionId },
//       {
//         $set: {
//           sessionId,
//           customerId: customerObjectId,
//           language,
//           requirements,
//           summary: assistantReply,
//           status: "requirements_collected",
//           updatedAt: currentTime,
//         },
//         $setOnInsert: {
//           createdAt: currentTime,
//         },
//       },
//       { upsert: true }
//     );
//   }
// }

// // --------------------------------------------------
// // MAIN CHAT API
// // --------------------------------------------------

// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json();

//     const message = String(body.message ?? "").trim();
//     const language = getLanguage(body.language);
//     const history = getHistory(body.history);

//     const sessionId =
//       typeof body.sessionId === "string"
//         ? body.sessionId.trim()
//         : "";

//     const customerId =
//       typeof body.customerId === "string"
//         ? body.customerId.trim()
//         : "";

//     // --------------------------------------------------
//     // VALIDATE MESSAGE
//     // --------------------------------------------------

//     if (!message) {
//       return NextResponse.json(
//         { error: "Message is required." },
//         { status: 400 }
//       );
//     }

//     if (message.length > 4000) {
//       return NextResponse.json(
//         { error: "Message is too long." },
//         { status: 413 }
//       );
//     }

//     // --------------------------------------------------
//     // VALIDATE CUSTOMER SESSION
//     // --------------------------------------------------

//     if (!sessionId || !customerId) {
//       return NextResponse.json(
//         {
//           error:
//             "Customer session is missing. Please restart the chat.",
//         },
//         { status: 400 }
//       );
//     }

//     if (!ObjectId.isValid(customerId)) {
//       return NextResponse.json(
//         { error: "Invalid customer session." },
//         { status: 400 }
//       );
//     }

//     // --------------------------------------------------
//     // VERIFY CUSTOMER IN MONGODB
//     // --------------------------------------------------

//     const db = await getDatabase();

//     const customer = await db.collection("customers").findOne({
//       _id: new ObjectId(customerId),
//       sessionId,
//     });

//     if (!customer) {
//       return NextResponse.json(
//         { error: "Customer session was not found." },
//         { status: 404 }
//       );
//     }

//     // --------------------------------------------------
//     // INITIALIZE RESPONSE
//     // --------------------------------------------------

//     let assistantReply = "";
//     let responseMode: "demo" | "ai" = "demo";

//     // --------------------------------------------------
//     // PROPERTY SEARCH FLOW
//     // --------------------------------------------------

//     if (isPropertySearchConversation(message, history)) {
//       assistantReply = getDemoReply(
//         message,
//         history,
//         language
//       );

//       responseMode = "demo";
//     } else {
//       // --------------------------------------------------
//       // OPENAI CONFIGURATION
//       // --------------------------------------------------

//       const apiKey = process.env.OPENAI_API_KEY?.trim();

//       if (!apiKey) {
//         console.warn(
//           "OPENAI_API_KEY is missing. Using demo response."
//         );

//         assistantReply = getDemoReply(
//           message,
//           history,
//           language
//         );

//         responseMode = "demo";
//       } else {
//         const model =
//           process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

//         // --------------------------------------------------
//         // SYSTEM PROMPT
//         // --------------------------------------------------

//         const systemPrompt = `
// You are ZERA AI, the property assistant of Zerobriks.

// Always respond in ${language}.

// ZEROBRIKS KNOWLEDGE:
// ${ZERA_KNOWLEDGE}

// CONVERSATION RULES:

// 1. Answer the customer's actual question.
// 2. Do not show the main menu when the customer asks a specific question.
// 3. Do not repeat questions that have already been answered.
// 4. Keep the current conversation context.
// 5. Ask only one follow-up question at a time.
// 6. Understand short answers using the previous assistant question.
// 7. If the user changes their request, follow the new request.
// 8. Never invent property listings, owners, prices, membership charges or availability.
// 9. Never claim that a property was searched, saved, listed or published unless an authorized service confirms it.
// 10. Guests can ask general questions.
// 11. Never ask for passwords, OTPs or card details.
// 12. Do not invent company policies or features.
// 13. Explain when information is unavailable.
// 14. Keep responses friendly, clear and concise.

// PROPERTY SEARCH:

// - Remember transaction type, locality, city, property type, BHK and budget.
// - Keep city and locality separate.
// - Understand answers using conversation context.
// - Do not restart the journey when the customer provides an answer.
// - Live property search is not connected in this demo.

// PROPERTY LISTING:

// - Ask whether the owner wants to rent out or sell.
// - Collect details one question at a time.
// - Never claim that a property has been published.

// MEMBERSHIP:

// - Do not invent current membership prices, validity or plan benefits.
// - Explain that brokerage and platform membership charges are different.

// SUPPORT:

// - Never ask for passwords, OTPs or card details.
// - Live account lookup and ticket creation are not connected in this demo.

// IMPORTANT:

// There is currently no live property listing, membership, payment,
// or support-ticket API connected.

// Never claim these operations have been completed.
// `;

//         // --------------------------------------------------
//         // PREPARE OPENAI MESSAGES
//         // --------------------------------------------------

//         const apiMessages = [
//           {
//             role: "system" as const,
//             content: systemPrompt,
//           },
//           ...history,
//           {
//             role: "user" as const,
//             content: message,
//           },
//         ];

//         // --------------------------------------------------
//         // CALL OPENAI
//         // --------------------------------------------------

//         const openAIReply = await getOpenAIReply({
//           apiKey,
//           model,
//           messages: apiMessages,
//         });

//         if (openAIReply) {
//           assistantReply = openAIReply;
//           responseMode = "ai";
//         } else {
//           // --------------------------------------------------
//           // OPENAI FAILED: USE DEMO FALLBACK
//           // --------------------------------------------------

//           console.warn(
//             "OpenAI unavailable. Falling back to demo response."
//           );

//           assistantReply = getDemoReply(
//             message,
//             history,
//             language
//           );

//           responseMode = "demo";
//         }
//       }
//     }

//     // --------------------------------------------------
//     // VALIDATE ASSISTANT RESPONSE
//     // --------------------------------------------------

//     if (!assistantReply || !assistantReply.trim()) {
//       console.error(
//         "Both AI and demo response returned an empty reply."
//       );

//       return NextResponse.json(
//         {
//           error: "No response was returned. Please try again.",
//         },
//         { status: 502 }
//       );
//     }

//     // --------------------------------------------------
//     // SAVE CONVERSATION TO MONGODB
//     // --------------------------------------------------

//     await saveConversationTurn({
//       sessionId,
//       customerId,
//       language,
//       userMessage: message,
//       assistantReply,
//     });

//     // --------------------------------------------------
//     // RETURN CHAT RESPONSE
//     // --------------------------------------------------

//     return NextResponse.json({
//       success: true,
//       reply: assistantReply,
//       mode: responseMode,
//     });

//   } catch (error) {
//     console.error("Chat route error:", error);

//     return NextResponse.json(
//       {
//         error: "Unable to process or save your message.",
//       },
//       { status: 500 }
//     );
//   }
// }
