import db from "./db";

const agents = db.prepare("SELECT * FROM agents").all();
const requests = db.prepare("SELECT * FROM requests").all();

console.log("Total Agents:", agents.length);
console.log("Total Requests:", requests.length);

console.log("Agents:", agents);
console.log("Requests:", requests.length);

db.close();