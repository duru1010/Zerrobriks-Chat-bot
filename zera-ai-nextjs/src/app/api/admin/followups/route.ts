
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = [
  "pending",
  "ongoing",
  "completed",
  "cancelled",
  "closed",
] as const;

type FollowupStatus = (typeof ALLOWED_STATUSES)[number];

function errorResponse(error: unknown, message: string) {
  console.error(message, error);

  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please log in again." },
      { status: 401 }
    );
  }

  return NextResponse.json(
    { success: false, error: message },
    { status: 500 }
  );
}

// GET: List follow-ups
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const db = await getDatabase();
    const params = request.nextUrl.searchParams;

    const search = (params.get("search") || "").trim();
    const status = params.get("status") || "all";

    const query: Record<string, unknown> = {};

    if (status !== "all") {
      if (!ALLOWED_STATUSES.includes(status as FollowupStatus)) {
        return NextResponse.json(
          { success: false, error: "Invalid status filter." },
          { status: 400 }
        );
      }

      query.status = status;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");

      query.$or = [
        { customerName: regex },
        { mobile: regex },
        { title: regex },
        { notes: regex },
      ];
    }

    const records = await db
      .collection("followups")
      .find(query)
      .sort({ followupDate: 1, createdAt: -1 })
      .limit(500)
      .toArray();

    const followups = records.map((item) => ({
      ...item,
      _id: item._id.toString(),
      customerId: item.customerId?.toString() || "",
      status: ALLOWED_STATUSES.includes(item.status)
        ? item.status
        : "pending",
      followupDate: item.followupDate
        ? new Date(item.followupDate).toISOString()
        : "",
      createdAt: item.createdAt
        ? new Date(item.createdAt).toISOString()
        : "",
    }));

    return NextResponse.json({
      success: true,
      followups,
    });
  } catch (error) {
    return errorResponse(error, "Unable to load follow-ups.");
  }
}

// POST: Create a follow-up
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();

    const customerName = String(body.customerName || "").trim();
    const mobile = String(body.mobile || "").trim();
    const title = String(body.title || "").trim();
    const notes = String(body.notes || "").trim();
    const followupDateValue = String(body.followupDate || "").trim();

    if (!customerName || !title || !followupDateValue) {
      return NextResponse.json(
        {
          success: false,
          error: "Customer name, title and follow-up date are required.",
        },
        { status: 400 }
      );
    }

    const followupDate = new Date(followupDateValue);

    if (Number.isNaN(followupDate.getTime())) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid follow-up date." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Link the follow-up to an existing customer when the mobile matches.
    const customer = mobile
      ? await db.collection("customers").findOne({ mobile })
      : null;

    const now = new Date();

    const newFollowup = {
      customerName,
      mobile,
      customerId: customer?._id || null,
      sessionId: customer?.sessionId || null,
      title,
      notes,
      followupDate,
      status: "pending" as FollowupStatus,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db
      .collection("followups")
      .insertOne(newFollowup);

    return NextResponse.json(
      {
        success: true,
        message: "Follow-up created successfully.",
        followup: {
          ...newFollowup,
          _id: result.insertedId.toString(),
          customerId: newFollowup.customerId?.toString() || "",
          followupDate: followupDate.toISOString(),
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return errorResponse(error, "Unable to create follow-up.");
  }
}

// PATCH: Admin can change any follow-up status
export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();

    const id = String(body.id || "").trim();
    const status = String(body.status || "").toLowerCase() as FollowupStatus;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid follow-up ID." },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid follow-up status." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const result = await db.collection("followups").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Follow-up not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Follow-up status updated successfully.",
      status,
    });
  } catch (error) {
    return errorResponse(error, "Unable to update follow-up status.");
  }
}
