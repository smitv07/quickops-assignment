
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import db from "@/app/lib/db";

export const runtime = "nodejs";

// GET: All requests fetch karna
export async function GET() {
  try {
    const requests = db.prepare(`
      SELECT * FROM requests
      ORDER BY priority ASC, createdAt ASC, id ASC
    `).all();

    return NextResponse.json(requests);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to fetch requests" },
      { status: 500 }
    );
  }
}

// POST: New request create karna
export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const priority = body.priority;
    const skill = body.skill;
    const effortPoints = body.effortPoints;

    if (title.length < 3 || title.length > 120) {
      return NextResponse.json(
        { error: "Title must be 3 to 120 characters" },
        { status: 400 }
      );
    }

    if (![1, 2, 3].includes(priority)) {
      return NextResponse.json(
        { error: "Priority must be 1, 2, or 3" },
        { status: 400 }
      );
    }

    if (!["api", "ui", "data", "security"].includes(skill)) {
      return NextResponse.json(
        { error: "Invalid skill" },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(effortPoints) ||
      effortPoints < 1 ||
      effortPoints > 5
    ) {
      return NextResponse.json(
        { error: "Effort must be between 1 and 5" },
        { status: 400 }
      );
    }

    const newRequest = {
      id: randomUUID(),
      title,
      priority,
      createdAt: new Date().toISOString(),
      skill,
      effortPoints,
    };

    db.prepare(`
      INSERT INTO requests (
        id, title, priority, createdAt, skill, effortPoints
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      newRequest.id,
      newRequest.title,
      newRequest.priority,
      newRequest.createdAt,
      newRequest.skill,
      newRequest.effortPoints
    );

    return NextResponse.json(newRequest, { status: 201 });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to create request" },
      { status: 500 }
    );
  }
}
