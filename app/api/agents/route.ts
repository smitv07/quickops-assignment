import { NextResponse } from "next/server";
import db from "@/app/lib/db";

export async function GET() {
  try {
    const agents = db.prepare("SELECT * FROM agents").all() as {
      id: string;
      name: string;
      skills: string;
      capacityPoints: number;
    }[];

    const formattedAgents = agents.map((agent) => ({
      ...agent,
      skills: JSON.parse(agent.skills),
    }));

    return NextResponse.json(formattedAgents);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch agents" },
      { status: 500 }
    );
  }
}