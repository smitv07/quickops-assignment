import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dbPath = path.join(process.cwd(), "quickops.db");

const db = new Database(dbPath);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    skills TEXT NOT NULL,
    capacityPoints INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    priority INTEGER NOT NULL,
    createdAt TEXT NOT NULL,
    skill TEXT NOT NULL,
    effortPoints INTEGER NOT NULL,
    assignedAgentId TEXT,
    unassignedReason TEXT
  );
`);

const agentCount = db
  .prepare("SELECT COUNT(*) as count FROM agents")
  .get() as { count: number };

if (agentCount.count === 0) {
  const seedPath = path.join(process.cwd(), "seed.json");
  const seed = JSON.parse(fs.readFileSync(seedPath, "utf-8"));

  const insertAgent = db.prepare(`
    INSERT INTO agents (id, name, skills, capacityPoints)
    VALUES (?, ?, ?, ?)
  `);

  const insertRequest = db.prepare(`
    INSERT INTO requests (
      id, title, priority, createdAt, skill, effortPoints
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertSeed = db.transaction(() => {
    for (const agent of seed.agents) {
      insertAgent.run(
        agent.id,
        agent.name,
        JSON.stringify(agent.skills),
        agent.capacityPoints
      );
    }

    for (const request of seed.requests) {
      insertRequest.run(
        request.id,
        request.title,
        request.priority,
        request.createdAt,
        request.skill,
        request.effortPoints
      );
    }
  });

  insertSeed();
}

export default db;