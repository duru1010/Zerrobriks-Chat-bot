
import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 20)
    );

    const db = await getDatabase();
    const customers = db.collection("customers");

    const filter = search
      ? {
          $or: [
            { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
            { mobile: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          ],
        }
      : {};

    const [total, records] = await Promise.all([
      customers.countDocuments(filter),

      customers
        .aggregate([
          { $match: filter },
          { $sort: { createdAt: -1 } },
          { $skip: (page - 1) * limit },
          { $limit: limit },
          {
            $lookup: {
              from: "conversations",
              let: { customerId: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: { $eq: ["$customerId", "$$customerId"] },
                  },
                },
                { $sort: { updatedAt: -1 } },
                {
                  $project: {
                    sessionId: 1,
                    updatedAt: 1,
                    messages: 1,
                  },
                },
              ],
              as: "conversationRecords",
            },
          },
          {
            $addFields: {
              conversationCount: { $size: "$conversationRecords" },
              latestConversation: {
                $arrayElemAt: ["$conversationRecords", 0],
              },
            },
          },
          {
            $project: {
              name: 1,
              mobile: 1,
              language: 1,
              sessionId: 1,
              createdAt: 1,
              updatedAt: 1,
              conversationCount: 1,
              latestMessage: {
                $arrayElemAt: [
                  "$latestConversation.messages",
                  -1,
                ],
              },
            },
          },
        ])
        .toArray(),
    ]);

    return NextResponse.json({
      success: true,
      customers: records.map((customer: any) => ({
        ...customer,
        _id: customer._id.toString(),
        latestMessage: customer.latestMessage
          ? {
              role: customer.latestMessage.role,
              content: customer.latestMessage.content,
              timestamp: customer.latestMessage.timestamp,
            }
          : null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("ADMIN CUSTOMERS API:", error);

    const unauthorized =
      error instanceof Error && error.message === "UNAUTHORIZED";

    return NextResponse.json(
      {
        success: false,
        error: unauthorized ? "Unauthorized" : "Unable to fetch customers.",
      },
      { status: unauthorized ? 401 : 500 }
    );
  }
}
