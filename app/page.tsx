
"use client";

import { useEffect, useState, type FormEvent } from "react";

type RequestItem = {
  id: string;
  title: string;
  priority: number;
  createdAt: string;
  skill: string;
  effortPoints: number;
  assignedAgentId: string | null;
  unassignedReason: string | null;
};

export default function Home() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("2");
  const [skill, setSkill] = useState("api");
  const [effortPoints, setEffortPoints] = useState("2");

  // Database se requests load karna
  async function loadRequests() {
    try {
      setError("");

      const response = await fetch("/api/requests");
      if (!response.ok) {
        throw new Error("Could not load requests");
      }

      const data = await response.json();
      setRequests(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  // New request create karna
  async function handleAddRequest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          priority: Number(priority),
          skill,
          effortPoints: Number(effortPoints),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create request");
      }

      setTitle("");
      setPriority("2");
      setSkill("api");
      setEffortPoints("2");

      setMessage("New request added successfully!");
      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  // Assignment run karna
  async function handleRunAssignment() {
    setRunning(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/assign", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Assignment failed");
      }

      setRequests(data.requests);
      setMessage(
        `Assignment complete! ${data.summary.newlyAssigned} new requests assigned.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setRunning(false);
    }
  }

  // Summary counts
  const totalRequests = requests.length;

  const assignedCount = requests.filter(
    (request) => request.assignedAgentId
  ).length;

  const unassignedCount = totalRequests - assignedCount;

  // Filter requests
  const filteredRequests = requests.filter((request) => {
    const matchesPriority =
      priorityFilter === "all" ||
      request.priority.toString() === priorityFilter;

    const matchesAssignment =
      assignmentFilter === "all" ||
      (assignmentFilter === "assigned" &&
        Boolean(request.assignedAgentId)) ||
      (assignmentFilter === "unassigned" &&
        !request.assignedAgentId);

    return matchesPriority && matchesAssignment;
  });

  return (
    <main className="min-h-screen bg-[#0b1120] text-white p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-400">
              QUICKOPS
            </p>
            <h1 className="mt-1 text-3xl font-bold">
              Operations Queue
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Manage requests and assign work to available agents.
            </p>
          </div>

          <button
            onClick={handleRunAssignment}
            disabled={running || loading}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? "Running..." : "Run Assignment"}
          </button>
        </header>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">
            {message}
          </div>
        )}

        {/* Summary Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#151e30] p-5">
            <p className="text-sm text-slate-400">Total Requests</p>
            <h2 className="mt-2 text-3xl font-bold">
              {totalRequests}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#151e30] p-5">
            <p className="text-sm text-slate-400">Assigned</p>
            <h2 className="mt-2 text-3xl font-bold text-green-400">
              {assignedCount}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#151e30] p-5">
            <p className="text-sm text-slate-400">Unassigned</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-400">
              {unassignedCount}
            </h2>
          </div>
        </section>

        {/* Add Request Form */}
        <section className="mb-8 rounded-xl border border-slate-800 bg-[#151e30] p-5">
          <h2 className="mb-5 text-xl font-semibold">
            Add New Request
          </h2>

          <form
            onSubmit={handleAddRequest}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div className="lg:col-span-2">
              <label className="mb-2 block text-sm text-slate-300">
                Request Title
              </label>
              <input
                required
                minLength={3}
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter request title"
                className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="1">1 - High</option>
                <option value="2">2 - Medium</option>
                <option value="3">3 - Low</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Skill
              </label>
              <select
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="api">API</option>
                <option value="ui">UI</option>
                <option value="data">Data</option>
                <option value="security">Security</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Effort Points
              </label>
              <select
                value={effortPoints}
                onChange={(e) => setEffortPoints(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-5">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                + Add Request
              </button>
            </div>
          </form>
        </section>

        {/* Requests Table */}
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#151e30]">
          <div className="flex flex-col gap-4 border-b border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                All Requests
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {filteredRequests.length} requests displayed
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-2 text-sm outline-none"
              >
                <option value="all">All Priorities</option>
                <option value="1">High Priority</option>
                <option value="2">Medium Priority</option>
                <option value="3">Low Priority</option>
              </select>

              <select
                value={assignmentFilter}
                onChange={(e) => setAssignmentFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#0b1120] px-3 py-2 text-sm outline-none"
              >
                <option value="all">All Requests</option>
                <option value="assigned">Assigned</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p className="p-8 text-center text-slate-400">
              Loading requests...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#0f192b] text-slate-400">
                  <tr>
                    <th className="px-5 py-4 font-medium">Request</th>
                    <th className="px-5 py-4 font-medium">Priority</th>
                    <th className="px-5 py-4 font-medium">Skill</th>
                    <th className="px-5 py-4 font-medium">Effort</th>
                    <th className="px-5 py-4 font-medium">Assigned Agent</th>
                    <th className="px-5 py-4 font-medium">Status / Reason</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {filteredRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-white/[0.03]">
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">
                          {request.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {request.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                          request.priority === 1
                            ? "bg-red-500/10 text-red-400"
                            : request.priority === 2
                            ? "bg-yellow-500/10 text-yellow-400"
                            : "bg-slate-500/20 text-slate-300"
                        }`}>
                          {request.priority === 1
                            ? "High"
                            : request.priority === 2
                            ? "Medium"
                            : "Low"}
                        </span>
                      </td>

                      <td className="px-5 py-4 capitalize text-slate-300">
                        {request.skill}
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {request.effortPoints}
                      </td>

                      <td className="px-5 py-4 text-slate-300">
                        {request.assignedAgentId || "—"}
                      </td>

                      <td className="px-5 py-4">
                        {request.assignedAgentId ? (
                          <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                            Assigned
                          </span>
                        ) : (
                          <div>
                            <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs text-orange-400">
                              Unassigned
                            </span>
                            {request.unassignedReason && (
                              <p className="mt-2 text-xs text-slate-400">
                                {request.unassignedReason}
                              </p>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredRequests.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-slate-400"
                      >
                        No requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
