
import { NextRequest, NextResponse } from "next/server";
import { ObjectId, type UpdateFilter } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { ZERA_KNOWLEDGE } from "@/lib/knowledge";

import {
  getDemoReply,
  isPropertySearchConversation,
  type ChatMessage,
  type ZeraLanguage,
} from "@/lib/demo";

export const runtime = "nodejs";

const validLanguages: ZeraLanguage[] = [
  "English",
  "Hindi",
  "Marathi",
];

type ConversationDocument = {
  sessionId: string;
  customerId?: ObjectId;
  language?: ZeraLanguage;
  messages?: {
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
  }[];
  createdAt?: Date;
  updatedAt?: Date;
};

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
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is ChatMessage =>
        item !== null &&
        typeof item === "object" &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
    )
    .map(item => ({
      role: item.role,
      content: item.content.slice(0, 4000),
    }))
    .slice(-20);
}

function extractPropertySummary(reply: string) {
  if (!/requirement summary|your requirements|summary/i.test(reply)) {
    return null;
  }

  const getValue = (label: string) => {
    const match = reply.match(
      new RegExp(`(?:^|\\n)\\s*${label}\\s*:\\s*(.+)`, "i")
    );

    return match?.[1]?.trim() || "";
  };

  const requirements = {
    transaction: getValue("Transaction"),
    propertyType: getValue("Property Type") || getValue("Property"),
    bhk: getValue("BHK"),
    locality: getValue("Locality"),
    city: getValue("City"),
    budget: getValue("Budget"),
  };

  const hasData = Object.values(requirements).some(Boolean);

  return hasData ? requirements : null;
}

async function saveConversationTurn(params: {
  sessionId: string;
  customerId: string;
  language: ZeraLanguage;
  userMessage: string;
  assistantReply: string;
}) {
  const db = await getDatabase();

  const conversations =
    db.collection<ConversationDocument>("conversations");

  const propertyLeads = db.collection("property_leads");

  const {
    sessionId,
    customerId,
    language,
    userMessage,
    assistantReply,
  } = params;

  if (!ObjectId.isValid(customerId)) {
    throw new Error("Invalid customer ID.");
  }

  const customerObjectId = new ObjectId(customerId);
  const currentTime = new Date();

  const messages: NonNullable<
    ConversationDocument["messages"]
  > = [
    {
      role: "user",
      content: userMessage,
      timestamp: currentTime,
    },
    {
      role: "assistant",
      content: assistantReply,
      timestamp: currentTime,
    },
  ];

  const conversationUpdate: UpdateFilter<ConversationDocument> = {
    $set: {
      customerId: customerObjectId,
      language,
      updatedAt: currentTime,
    },
    $setOnInsert: {
      sessionId,
      createdAt: currentTime,
    },
    $push: {
      messages: {
        $each: messages,
      },
    },
  };

  await conversations.updateOne(
    { sessionId },
    conversationUpdate,
    { upsert: true }
  );

  // Save structured property requirements when a summary is generated.
  const requirements = extractPropertySummary(assistantReply);

  if (requirements) {
    await propertyLeads.updateOne(
      { sessionId },
      {
        $set: {
          sessionId,
          customerId: customerObjectId,
          language,
          requirements,
          summary: assistantReply,
          status: "requirements_collected",
          updatedAt: currentTime,
        },
        $setOnInsert: {
          createdAt: currentTime,
        },
      },
      { upsert: true }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const message = String(body.message ?? "").trim();
    const language = getLanguage(body.language);
    const history = getHistory(body.history);

    const sessionId =
      typeof body.sessionId === "string"
        ? body.sessionId.trim()
        : "";

    const customerId =
      typeof body.customerId === "string"
        ? body.customerId.trim()
        : "";

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    if (message.length > 4000) {
      return NextResponse.json(
        { error: "Message is too long." },
        { status: 413 }
      );
    }

    if (!sessionId || !customerId) {
      return NextResponse.json(
        { error: "Customer session is missing. Please restart the chat." },
        { status: 400 }
      );
    }

    if (!ObjectId.isValid(customerId)) {
      return NextResponse.json(
        { error: "Invalid customer session." },
        { status: 400 }
      );
    }

    // Verify that the session belongs to this customer.
    const db = await getDatabase();

    const customer = await db.collection("customers").findOne({
      _id: new ObjectId(customerId),
      sessionId,
    });

    if (!customer) {
      return NextResponse.json(
        { error: "Customer session was not found." },
        { status: 404 }
      );
    }

    let assistantReply = "";
    let responseMode: "demo" | "ai" = "demo";

    // Preserve your existing property search flow.
    if (isPropertySearchConversation(message, history)) {
      assistantReply = getDemoReply(message, history, language);
    } else {
      const apiKey = process.env.OPENAI_API_KEY;

      if (!apiKey) {
        assistantReply = getDemoReply(message, history, language);
      } else {
        const model =
          process.env.OPENAI_MODEL || "gpt-4o-mini";

        const systemPrompt = `
You are ZERA AI, the property assistant of Zerobriks.

Always respond in ${language}.

ZEROBRIKS KNOWLEDGE:
${ZERA_KNOWLEDGE}

CONVERSATION RULES:

1. Answer the customer's actual question.
2. Do not show the main menu when the customer asks a specific question.
3. Do not repeat questions that have already been answered.
4. Keep the current conversation context.
5. Ask only one follow-up question at a time.
6. Understand short answers using the previous assistant question.
7. If the user changes their request, follow the new request.
8. Never invent property listings, owners, prices, membership charges or availability.
9. Never claim that a property was searched, saved, listed or published unless an authorized service confirms it.
10. Guests can ask general questions.
11. Never ask for passwords, OTPs or card details.
12. Do not invent company policies or features.
13. Explain when information is unavailable.
14. Keep responses friendly, clear and concise.

PROPERTY SEARCH:
- Remember transaction type, locality, city, property type, BHK and budget.
- Keep city and locality separate.
- Understand answers using conversation context.
- Do not restart the journey when the customer provides an answer.
- Live property search is not connected in this demo.

PROPERTY LISTING:
- Ask whether the owner wants to rent out or sell.
- Collect details one question at a time.
- Never claim that a property has been published.

MEMBERSHIP:
- Do not invent current membership prices, validity or plan benefits.
- Explain that brokerage and platform membership charges are different.

SUPPORT:
- Never ask for passwords, OTPs or card details.
- Live account lookup and ticket creation are not connected in this demo.

IMPORTANT:
There is currently no live property listing, membership, payment,
or support-ticket API connected.
Never claim these operations have been completed.
`;

        const apiMessages = [
          { role: "system" as const, content: systemPrompt },
          ...history,
          { role: "user" as const, content: message },
        ];

        const response = await fetch(
          "https://api.openai.com/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model,
              temperature: 0.2,
              presence_penalty: 0.2,
              messages: apiMessages,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          console.error(
            "OpenAI API error:",
            data?.error?.message || response.statusText
          );

          return NextResponse.json(
            {
              error: "The AI service is temporarily unavailable. Please try again.",
            },
            { status: 502 }
          );
        }

        const answer = data.choices?.[0]?.message?.content;

        assistantReply =
          typeof answer === "string" ? answer.trim() : "";

        responseMode = "ai";
      }
    }

    if (!assistantReply) {
      return NextResponse.json(
        { error: "No response was returned. Please try again." },
        { status: 502 }
      );
    }

    // Save both messages before returning the response.
    await saveConversationTurn({
      sessionId,
      customerId,
      language,
      userMessage: message,
      assistantReply,
    });

    return NextResponse.json({
      success: true,
      reply: assistantReply,
      mode: responseMode,
    });
  } catch (error) {
    console.error("Chat route error:", error);

    return NextResponse.json(
      {
        error: "Unable to process or save your message.",
      },
      { status: 500 }
    );
  }
}
