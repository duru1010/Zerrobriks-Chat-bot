
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);

    const customerId = searchParams.get("customerId");
    const search = searchParams.get("search")?.trim() || "";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 20)
    );

    if (customerId && !ObjectId.isValid(customerId)) {
      return NextResponse.json(
        { success: false, error: "Invalid customer ID." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const conversations = db.collection("conversations");

    const filter: Record<string, any> = {};

    if (customerId) {
      filter.customerId = new ObjectId(customerId);
    }

    const pipeline: any[] = [
      { $match: filter },
      {
        $lookup: {
          from: "customers",
          localField: "customerId",
          foreignField: "_id",
          as: "customer",
        },
      },
      {
        $unwind: {
          path: "$customer",
          preserveNullAndEmptyArrays: true,
        },
      },
    ];

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      pipeline.push({
        $match: {
          $or: [
            { "customer.name": { $regex: safeSearch, $options: "i" } },
            { "customer.mobile": { $regex: safeSearch, $options: "i" } },
            { sessionId: { $regex: safeSearch, $options: "i" } },
          ],
        },
      });
    }

    const countPipeline = [
      ...pipeline,
      { $count: "total" },
    ];

    const dataPipeline = [
      ...pipeline,
      { $sort: { updatedAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $project: {
          sessionId: 1,
          language: 1,
          createdAt: 1,
          updatedAt: 1,
          messages: 1,
          customerId: 1,
          customerName: {
            $ifNull: ["$customer.name", "$customerName"],
          },
          mobile: {
            $ifNull: ["$customer.mobile", "$mobile"],
          },
          customerLanguage: "$customer.language",
        },
      },
    ];

    const [countResult, records] = await Promise.all([
      conversations.aggregate(countPipeline).toArray(),
      conversations.aggregate(dataPipeline).toArray(),
    ]);

    const total = countResult[0]?.total || 0;

    return NextResponse.json({
      success: true,
      conversations: records.map((record: any) => ({
        ...record,
        _id: record._id.toString(),
        customerId: record.customerId?.toString() || null,
        messages: Array.isArray(record.messages)
          ? record.messages
          : [],
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("ADMIN CONVERSATIONS API:", error);

    const unauthorized =
      error instanceof Error && error.message === "UNAUTHORIZED";

    return NextResponse.json(
      {
        success: false,
        error: unauthorized
          ? "Unauthorized"
          : "Unable to fetch conversations.",
      },
      { status: unauthorized ? 401 : 500 }
    );
  }
}
