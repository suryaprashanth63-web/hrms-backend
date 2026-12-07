import "dotenv/config";
import { app } from "./app.js";
import { connectDb } from "./config/db.js";

const { MONGODB_URI, JWT_SECRET, PORT = 4000 } = process.env;

if (!MONGODB_URI?.startsWith("mongodb") || !JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.startsWith("paste")) {
  console.error("Check your .env file: set MONGODB_URI, and JWT_SECRET with at least 32 characters.");
  process.exit(1);
}

try {
  await connectDb(MONGODB_URI);
  console.log("Database connected");
  app.listen(PORT, () => console.log(`HRMS server running on http://localhost:${PORT}`));
} catch (err) {
  console.error("Could not connect to the database:", err.message);
  process.exit(1);
}
