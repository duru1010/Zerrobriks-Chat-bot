
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES = [
  "pending",
  "ongoing",
  "contacted",
  "closed",
] as const;

type LeadStatus = (typeof ALLOWED_STATUSES)[number];

function normalizeStatus(status?: string): LeadStatus {
  const value = String(status || "").toLowerCase();

  if (value === "ongoing") return "ongoing";
  if (value === "contacted") return "contacted";
  if (value === "closed" || value === "completed") return "closed";

  return "pending";
}

function getTransactionCategory(
  requirements: Record<string, unknown> = {},
  summary = ""
) {
  const value = [
    requirements.transaction,
    requirements.intent,
    requirements.action,
    requirements.listingType,
    requirements.purpose,
    requirements.type,
    summary,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    value.includes("rent out") ||
    value.includes("rent-out") ||
    value.includes("list for rent") ||
    value.includes("owner wants to rent")
  ) {
    return "rent_out";
  }

  if (
    value.includes("sell") ||
    value.includes("selling") ||
    value.includes("sale")
  ) {
    return "sell";
  }

  if (
    value.includes("buy") ||
    value.includes("purchase") ||
    value.includes("buyer")
  ) {
    return "buy";
  }

  if (
    value.includes("rent") ||
    value.includes("tenant") ||
    value.includes("lease")
  ) {
    return "rent";
  }

  return "other";
}

function getErrorResponse(error: unknown, fallback: string) {
  console.error(fallback, error);

  if (
    error instanceof Error &&
    error.message === "UNAUTHORIZED"
  ) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please log in again." },
      { status: 401 }
    );
  }

  return NextResponse.json(
    { success: false, error: fallback },
    { status: 500 }
  );
}

// GET: Fetch property requirements
export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const db = await getDatabase();
    const params = request.nextUrl.searchParams;

    const search = (params.get("search") || "").trim().toLowerCase();
    const type = params.get("type") || "all";
    const status = params.get("status") || "all";

    const page = Math.max(
      1,
      Number.parseInt(params.get("page") || "1", 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(params.get("limit") || "100", 10) || 100
      )
    );

    const leads = await db
      .collection("property_leads")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    // Match customers using either customerId or sessionId.
    const customerConditions: Record<string, unknown>[] = [];

    const objectIds = leads
      .map((lead) => lead.customerId)
      .filter(
        (id): id is ObjectId => id instanceof ObjectId
      );

    const stringCustomerIds = leads
      .map((lead) => lead.customerId)
      .filter((id): id is string => typeof id === "string");

    const sessionIds = leads
      .map((lead) => lead.sessionId)
      .filter((id): id is string => typeof id === "string");

    if (objectIds.length > 0) {
      customerConditions.push({
        _id: { $in: objectIds },
      });
    }

    if (stringCustomerIds.length > 0) {
      customerConditions.push({
        _id: {
          $in: stringCustomerIds
            .filter((id) => ObjectId.isValid(id))
            .map((id) => new ObjectId(id)),
        },
      });
    }

    if (sessionIds.length > 0) {
      customerConditions.push({
        sessionId: { $in: sessionIds },
      });
    }

    const customers =
      customerConditions.length > 0
        ? await db
            .collection("customers")
            .find({ $or: customerConditions })
            .toArray()
        : [];

    const customerMap = new Map<string, (typeof customers)[number]>();

    for (const customer of customers) {
      if (customer._id) {
        customerMap.set(customer._id.toString(), customer);
      }

      if (customer.sessionId) {
        customerMap.set(String(customer.sessionId), customer);
      }
    }

    let results = leads.map((lead) => {
      const customerId = lead.customerId?.toString();

      const customer =
        (customerId ? customerMap.get(customerId) : undefined) ||
        (lead.sessionId
          ? customerMap.get(String(lead.sessionId))
          : undefined);

      const requirements =
        lead.requirements &&
        typeof lead.requirements === "object"
          ? lead.requirements
          : {};

      return {
        _id: lead._id.toString(),
        sessionId: String(lead.sessionId || ""),
        customerId: customerId || "",
        customerName: customer?.name || "Unknown Customer",
        mobile: customer?.mobile || "",
        language: lead.language || customer?.language || "English",
        requirements,
        summary: String(lead.summary || ""),
        status: normalizeStatus(lead.status),
        createdAt: lead.createdAt || null,
        updatedAt: lead.updatedAt || null,
      };
    });

    if (type !== "all") {
      results = results.filter(
        (lead) =>
          getTransactionCategory(
            lead.requirements,
            lead.summary
          ) === type
      );
    }

    if (status !== "all") {
      results = results.filter(
        (lead) => normalizeStatus(lead.status) === status
      );
    }

    if (search) {
      results = results.filter((lead) => {
        const searchable = [
          lead.customerName,
          lead.mobile,
          lead.sessionId,
          lead.summary,
          JSON.stringify(lead.requirements),
        ]
          .join(" ")
          .toLowerCase();

        return searchable.includes(search);
      });
    }

    const total = results.length;
    const start = (page - 1) * limit;
    const paginatedResults = results.slice(start, start + limit);

    return NextResponse.json({
      success: true,
      requirements: paginatedResults,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return getErrorResponse(
      error,
      "Unable to load property requirements."
    );
  }
}

// PATCH: Update a requirement status
export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();

    const body = await request.json();

    const id = String(body.id || "");
    const status = String(body.status || "").toLowerCase();

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid requirement ID." },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.includes(status as LeadStatus)) {
      return NextResponse.json(
        { success: false, error: "Invalid status value." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const result = await db
      .collection("property_leads")
      .updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            status: status as LeadStatus,
            updatedAt: new Date(),
          },
        }
      );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Requirement not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Requirement status updated successfully.",
      status,
    });
  } catch (error) {
    return getErrorResponse(
      error,
      "Unable to update requirement status."
    );
  }
}
