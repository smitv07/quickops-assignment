
import { NextResponse } from "next/server";
import db from "@/app/lib/db";
import {
  runAssignment,
  type Agent,
  type Request as QueueRequest,
} from "@/app/lib/assignment";

export const runtime = "nodejs";

export async function POST() {
  try {
    // 1. Database se agents fetch karo
    const agentRows = db.prepare(`
      SELECT * FROM agents
    `).all() as {
      id: string;
      name: string;
      skills: string;
      capacityPoints: number;
    }[];

    // 2. Database se requests fetch karo
    const requestRows = db.prepare(`
      SELECT * FROM requests
      ORDER BY priority ASC, createdAt ASC, id ASC
    `).all() as {
      id: string;
      title: string;
      priority: number;
      createdAt: string;
      skill: string;
      effortPoints: number;
      assignedAgentId: string | null;
      unassignedReason: string | null;
    }[];

    // 3. Agent skills ko JSON se array mein convert karo
    const agents: Agent[] = agentRows.map((agent) => ({
      ...agent,
      skills: JSON.parse(agent.skills),
    }));

    const requests: QueueRequest[] = requestRows.map((request) => ({
      ...request,
      assignedAgentId: request.assignedAgentId ?? undefined,
      unassignedReason: request.unassignedReason ?? undefined,
    }));

    // 4. Pehle se assigned requests ki capacity calculate karo
    const usedCapacity: Record<string, number> = {};

    for (const request of requests) {
      if (request.assignedAgentId) {
        usedCapacity[request.assignedAgentId] =
          (usedCapacity[request.assignedAgentId] || 0) +
          request.effortPoints;
      }
    }

    const availableAgents = agents.map((agent) => ({
      ...agent,
      capacityPoints:
        agent.capacityPoints - (usedCapacity[agent.id] || 0),
    }));

    // 5. Assignment algorithm run karo
    const result = runAssignment(availableAgents, requests);

    // 6. Sirf pending requests ke assignments database mein save karo
    const updateRequest = db.prepare(`
      UPDATE requests
      SET assignedAgentId = ?, unassignedReason = ?
      WHERE id = ? AND assignedAgentId IS NULL
    `);

    const saveAssignments = db.transaction(() => {
      for (const request of result.requests) {
        if (request.assignedAgentId || request.unassignedReason) {
          updateRequest.run(
            request.assignedAgentId ?? null,
            request.unassignedReason ?? null,
            request.id
          );
        }
      }
    });

    saveAssignments();

    // 7. Updated requests database se dobara fetch karo
    const updatedRequests = db.prepare(`
      SELECT * FROM requests
      ORDER BY priority ASC, createdAt ASC, id ASC
    `).all();

    const assignedCount = result.requests.filter(
      (request) => request.assignedAgentId
    ).length;

    const unassignedCount = result.requests.filter(
      (request) => !request.assignedAgentId
    ).length;

    const newlyAssignedCount = result.requests.filter(
      (request) =>
        !requests.find((oldRequest) => oldRequest.id === request.id)
          ?.assignedAgentId && request.assignedAgentId
    ).length;

    return NextResponse.json({
      summary: {
        totalRequests: result.requests.length,
        assigned: assignedCount,
        unassigned: unassignedCount,
        newlyAssigned: newlyAssignedCount,
      },
      requests: updatedRequests,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to run assignment" },
      { status: 500 }
    );
  }
}
