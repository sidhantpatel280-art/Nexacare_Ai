import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log("========================================");
    console.log("✅ MONGODB CONNECTED");
    console.log("Host:", conn.connection.host);
    console.log("Port:", conn.connection.port);
    console.log("Database:", conn.connection.name);
    console.log("========================================");
  } catch (err) {
    console.error("========================================");
    console.error("❌ MONGODB CONNECTION ERROR");
    console.error(err.message);
    console.error("========================================");

    process.exit(1);
  }
};
