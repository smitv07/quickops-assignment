export type Agent = {
  id: string;
  name: string;
  skills: string[];
  capacityPoints: number;
};

export type Request = {
  id: string;
  title: string;
  priority: number;
  skill: string;
  effortPoints: number;
  createdAt: string;
  assignedAgentId?: string;
  unassignedReason?: string;
};

export function runAssignment(
  agents: Agent[],
  requests: Request[]
) {
  // Only unassigned requests
  const pendingRequests = requests
    .filter((request) => !request.assignedAgentId)
    .sort((a, b) => {
      // Priority: 1 is highest
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }

      // Older request first
      const dateDifference =
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime();

      if (dateDifference !== 0) {
        return dateDifference;
      }

      // Lowest request ID first
      return a.id.localeCompare(b.id);
    });

  const updatedAgents = agents.map((agent) => ({
    ...agent,
  }));

  const updatedRequests = requests.map((request) => ({
    ...request,
  }));

  for (const request of pendingRequests) {
    const matchingAgents = updatedAgents.filter((agent) =>
      agent.skills.includes(request.skill)
    );

    if (matchingAgents.length === 0) {
      const target = updatedRequests.find(
        (item) => item.id === request.id
      );

      if (target) target.unassignedReason = "no_matching_skill";
      continue;
    }

    const availableAgents = matchingAgents
      .filter((agent) => agent.capacityPoints >= request.effortPoints)
      .sort((a, b) => {
        const remainingA = a.capacityPoints - request.effortPoints;
        const remainingB = b.capacityPoints - request.effortPoints;

        if (remainingA !== remainingB) {
          return remainingB - remainingA;
        }

        return a.id.localeCompare(b.id);
      });

    const target = updatedRequests.find(
      (item) => item.id === request.id
    );

    if (availableAgents.length === 0) {
      if (target) target.unassignedReason = "no_capacity";
      continue;
    }

    const selectedAgent = availableAgents[0];

    selectedAgent.capacityPoints -= request.effortPoints;

    if (target) {
      target.assignedAgentId = selectedAgent.id;
      delete target.unassignedReason;
    }
  }

  return {
    agents: updatedAgents,
    requests: updatedRequests,
  };
}