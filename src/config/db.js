import mongoose from "mongoose";

export async function connectDb(uri) {
  await mongoose.connect(uri, { dbName: "hrms", serverSelectionTimeoutMS: 10000 });
}
