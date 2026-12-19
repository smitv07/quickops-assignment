import { strict as assert } from "node:assert";
import { runAssignment, Agent, Request } from "./assignment";

const agents: Agent[] = [
  {
    id: "A1",
    name: "Anika",
    skills: ["api", "ui"],
    capacityPoints: 5,
  },
  {
    id: "A2",
    name: "Dev",
    skills: ["api", "data"],
    capacityPoints: 5,
  },
];

function makeRequest(
  skill: string,
  effortPoints: number
): Request {
  return {
    id: "R101",
    title: "Test Request",
    priority: 1,
    skill,
    effortPoints,
    createdAt: "2026-11-10T09:00:00Z",
  };
}

// Test 1: No matching skill
const test1 = runAssignment(
  agents,
  [makeRequest("security", 1)]
);
assert.equal(
  test1.requests[0].unassignedReason,
  "no_matching_skill"
);

// Test 2: Not enough capacity
const test2 = runAssignment(
  [{ ...agents[0], capacityPoints: 2 }],
  [makeRequest("api", 3)]
);
assert.equal(
  test2.requests[0].unassignedReason,
  "no_capacity"
);

// Test 3: Tie-break by lowest agent ID
const test3 = runAssignment(
  agents,
  [makeRequest("api", 2)]
);
assert.equal(test3.requests[0].assignedAgentId, "A1");

// Test 4: Running again should not change assignment
const firstRun = runAssignment(
  agents,
  [makeRequest("api", 2)]
);

const secondRun = runAssignment(
  firstRun.agents,
  firstRun.requests
);

assert.deepEqual(secondRun, firstRun);

console.log("All 4 tests passed!");