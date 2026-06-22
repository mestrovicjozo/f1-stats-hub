import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer = null;

export async function connectDB() {
  let uri = process.env.MONGODB_URI?.trim();
  let mode = "external";

  if (!uri) {
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: "f1stats" },
    });
    uri = memoryServer.getUri();
    mode = "in-memory";
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected (${mode})`);
  return { uri, mode };
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
