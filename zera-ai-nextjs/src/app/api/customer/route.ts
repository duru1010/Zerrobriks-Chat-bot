
import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { UpdateFilter } from "mongodb";

export const runtime = "nodejs";

type MessageInput = {
  role: "user" | "assistant";
  content: string;
};

type ConversationMessage = MessageInput & {
  timestamp: Date;
};

type ConversationDocument = {
  sessionId: string;
  customerId: unknown;
  customerName: string;
  mobile: string;
  email: string;
  language: string;
  messages: ConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
};

function cleanMessages(value: unknown): MessageInput[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is MessageInput =>
        item !== null &&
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { sessionId, name, mobile, email, language } = body;

    // Validate required fields
    if (
      typeof sessionId !== "string" ||
      !sessionId.trim() ||
      typeof name !== "string" ||
      typeof mobile !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Session ID, name and mobile are required.",
        },
        { status: 400 }
      );
    }

    const cleanSessionId = sessionId.trim();
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, "");

    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    // Validate name
    if (cleanName.length < 2 || cleanName.length > 100) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid name." },
        { status: 400 }
      );
    }

    // Validate mobile
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid mobile number." },
        { status: 400 }
      );
    }

    // Validate email only when provided
    if (
      cleanEmail &&
      (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
        cleanEmail.length > 254)
    ) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Validate preferred language
    const validLanguages = ["English", "Hindi", "Marathi"];

    const selectedLanguage =
      typeof language === "string" &&
      validLanguages.includes(language)
        ? language
        : "English";

    const db = await getDatabase();

    const customers = db.collection("customers");

    const conversations =
      db.collection<ConversationDocument>("conversations");

    const currentTime = new Date();

    // Save customer details
    await customers.updateOne(
      { sessionId: cleanSessionId },
      {
        $set: {
          sessionId: cleanSessionId,
          name: cleanName,
          mobile: cleanMobile,
          email: cleanEmail,
          language: selectedLanguage,
          updatedAt: currentTime,
        },
        $setOnInsert: {
          createdAt: currentTime,
        },
      },
      { upsert: true }
    );

    // Get customer record
    const customer = await customers.findOne({
      sessionId: cleanSessionId,
    });

    if (!customer) {
      throw new Error("Customer record could not be retrieved.");
    }

    // Prepare initial messages
    const initialMessages: ConversationMessage[] = cleanMessages(
      body.messages
    ).map((message) => ({
      ...message,
      timestamp: currentTime,
    }));

    // Prepare conversation update
    const conversationUpdate: UpdateFilter<ConversationDocument> = {
      $set: {
        customerId: customer._id,
        customerName: cleanName,
        mobile: cleanMobile,
        email: cleanEmail,
        language: selectedLanguage,
        updatedAt: currentTime,
      },
      $setOnInsert: {
        sessionId: cleanSessionId,
        createdAt: currentTime,
      },
    };

    // Add messages only when available
    if (initialMessages.length > 0) {
      conversationUpdate.$push = {
        messages: {
          $each: initialMessages,
        },
      };
    }

    await conversations.updateOne(
      { sessionId: cleanSessionId },
      conversationUpdate,
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "Customer and initial conversation saved successfully.",
      sessionId: cleanSessionId,
      customerId: customer._id.toString(),
    });
  } catch (error) {
    console.error("CUSTOMER API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to save customer details. Please try again.",
      },
      { status: 500 }
    );
  }
}
