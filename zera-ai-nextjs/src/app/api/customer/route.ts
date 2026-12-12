
// import { NextRequest, NextResponse } from "next/server";
// import { getDatabase } from "@/lib/mongodb";
// import { UpdateFilter } from "mongodb";

// export const runtime = "nodejs";

// type MessageInput = {
//   role: "user" | "assistant";
//   content: string;
// };

// type ConversationMessage = MessageInput & {
//   timestamp: Date;
// };

// type ConversationDocument = {
//   sessionId: string;
//   customerId: unknown;
//   customerName: string;
//   mobile: string;
//   email: string;
//   language: string;
//   messages: ConversationMessage[];
//   createdAt: Date;
//   updatedAt: Date;
// };

// function cleanMessages(value: unknown): MessageInput[] {
//   if (!Array.isArray(value)) return [];

//   return value
//     .filter(
//       (item): item is MessageInput =>
//         item !== null &&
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

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();

//     const { sessionId, name, mobile, email, language } = body;

//     // Validate required fields
//     if (
//       typeof sessionId !== "string" ||
//       !sessionId.trim() ||
//       typeof name !== "string" ||
//       typeof mobile !== "string"
//     ) {
//       return NextResponse.json(
//         {
//           success: false,
//           error: "Session ID, name and mobile are required.",
//         },
//         { status: 400 }
//       );
//     }

//     const cleanSessionId = sessionId.trim();
//     const cleanName = name.trim();
//     const cleanMobile = mobile.replace(/\D/g, "");

//     const cleanEmail =
//       typeof email === "string" ? email.trim().toLowerCase() : "";

//     // Validate name
//     if (cleanName.length < 2 || cleanName.length > 100) {
//       return NextResponse.json(
//         { success: false, error: "Please enter a valid name." },
//         { status: 400 }
//       );
//     }

//     // Validate mobile
//     if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
//       return NextResponse.json(
//         { success: false, error: "Please enter a valid mobile number." },
//         { status: 400 }
//       );
//     }

//     // Validate email only when provided
//     if (
//       cleanEmail &&
//       (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) ||
//         cleanEmail.length > 254)
//     ) {
//       return NextResponse.json(
//         { success: false, error: "Please enter a valid email address." },
//         { status: 400 }
//       );
//     }

//     // Validate preferred language
//     const validLanguages = ["English", "Hindi", "Marathi"];

//     const selectedLanguage =
//       typeof language === "string" &&
//       validLanguages.includes(language)
//         ? language
//         : "English";

//     const db = await getDatabase();

//     const customers = db.collection("customers");

//     const conversations =
//       db.collection<ConversationDocument>("conversations");

//     const currentTime = new Date();

//     // Save customer details
//     await customers.updateOne(
//       { sessionId: cleanSessionId },
//       {
//         $set: {
//           sessionId: cleanSessionId,
//           name: cleanName,
//           mobile: cleanMobile,
//           email: cleanEmail,
//           language: selectedLanguage,
//           updatedAt: currentTime,
//         },
//         $setOnInsert: {
//           createdAt: currentTime,
//         },
//       },
//       { upsert: true }
//     );

//     // Get customer record
//     const customer = await customers.findOne({
//       sessionId: cleanSessionId,
//     });

//     if (!customer) {
//       throw new Error("Customer record could not be retrieved.");
//     }

//     // Prepare initial messages
//     const initialMessages: ConversationMessage[] = cleanMessages(
//       body.messages
//     ).map((message) => ({
//       ...message,
//       timestamp: currentTime,
//     }));

//     // Prepare conversation update
//     const conversationUpdate: UpdateFilter<ConversationDocument> = {
//       $set: {
//         customerId: customer._id,
//         customerName: cleanName,
//         mobile: cleanMobile,
//         email: cleanEmail,
//         language: selectedLanguage,
//         updatedAt: currentTime,
//       },
//       $setOnInsert: {
//         sessionId: cleanSessionId,
//         createdAt: currentTime,
//       },
//     };

//     // Add messages only when available
//     if (initialMessages.length > 0) {
//       conversationUpdate.$push = {
//         messages: {
//           $each: initialMessages,
//         },
//       };
//     }

//     await conversations.updateOne(
//       { sessionId: cleanSessionId },
//       conversationUpdate,
//       { upsert: true }
//     );

//     return NextResponse.json({
//       success: true,
//       message: "Customer and initial conversation saved successfully.",
//       sessionId: cleanSessionId,
//       customerId: customer._id.toString(),
//     });
//   } catch (error) {
//     console.error("CUSTOMER API ERROR:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         error: "Unable to save customer details. Please try again.",
//       },
//       { status: 500 }
//     );
//   }
// }


import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";

type MessageInput = {
  role: "user" | "assistant";
  content: string;
};

function cleanMessages(value: unknown): MessageInput[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is MessageInput =>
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
    .slice(-40);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const sessionId =
      typeof body.sessionId === "string" ? body.sessionId.trim() : "";

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const mobile =
      typeof body.mobile === "string"
        ? body.mobile.replace(/\D/g, "")
        : "";

    const validLanguages = ["English", "Hindi", "Marathi"];

    const language =
      typeof body.language === "string" &&
      validLanguages.includes(body.language)
        ? body.language
        : "English";

    if (!sessionId || sessionId.length > 150) {
      return NextResponse.json(
        { success: false, error: "A valid session ID is required." },
        { status: 400 }
      );
    }

    if (
      name.length < 2 ||
      name.length > 100 ||
      /^\d+$/.test(name)
    ) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid full name." },
        { status: 400 }
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
      email.length > 254
    ) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid 10-digit Indian mobile number.",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const now = new Date();

    const customers = db.collection("customers");

    // Create or update the customer.
    await customers.updateOne(
      { sessionId },
      {
        $set: {
          sessionId,
          name,
          mobile,
          email,
          language,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const customer = await customers.findOne({ sessionId });

    if (!customer?._id) {
      throw new Error("Customer record could not be retrieved.");
    }

    const customerId = customer._id as ObjectId;

    const conversations = db.collection("conversations");

    const existingConversation = await conversations.findOne({
      sessionId,
    });

    const initialMessages = cleanMessages(body.messages).map((item) => ({
      ...item,
      timestamp: now,
    }));

    if (!existingConversation) {
      // Create conversation if it does not exist.
      await conversations.insertOne({
        sessionId,
        customerId,
        customerName: name,
        mobile,
        email,
        language,
        messages: initialMessages,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      // Update existing conversation details.
      await conversations.updateOne(
        { sessionId },
        {
          $set: {
            customerId,
            customerName: name,
            mobile,
            email,
            language,
            updatedAt: now,
          },
        }
      );

      // Add initial messages only if the conversation is empty.
      if (
        (!Array.isArray(existingConversation.messages) ||
          existingConversation.messages.length === 0) &&
        initialMessages.length > 0
      ) {
        await conversations.updateOne(
          { sessionId },
          {
            $set: {
              messages: initialMessages,
              updatedAt: now,
            },
          }
        );
      }
    }

    // Link any property requirement collected before registration.
    await db.collection("property_leads").updateOne(
      { sessionId },
      {
        $set: {
          customerId,
          customerName: name,
          email,
          mobile,
          language,
          updatedAt: now,
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: "Customer details saved successfully.",
      sessionId,
      customerId: customerId.toString(),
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
