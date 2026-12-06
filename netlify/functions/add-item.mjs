// CREATE: adds a new item to the database.
// The browser calls this at /api/add-item and sends { title: "...", event_package: "..." }

import { getDatabase } from "@netlify/database";

const db = getDatabase();

export default async function handler(req) {
  const data = await req.json();

  await db.sql`INSERT INTO items (title, event_package) VALUES (${data.title}, ${data.event_package})`;

  return Response.json({ message: "Item added" });
}

export const config = { path: "/api/add-item" };
