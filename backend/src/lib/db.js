import mongoose from "mongoose";

let connecting = null;

// One Atlas cluster can serve several apps, so a connection string without a database name
// gets this app's own database instead of the shared default ("test").
export const dbOptions = (uri) => (/^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri) ? {} : { dbName: "stremefiy" });

// Safe to call on every request: reuses the open connection, or the attempt already in progress.
export const connectDB = async () => {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) return;

  connecting ??= mongoose
    .connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
      ...dbOptions(process.env.MONGO_URI),
    })
    .then((conn) => console.log(`MongoDB Connected: ${conn.connection.host}`))
    .finally(() => {
      connecting = null;
    });

  await connecting;
};

export const requireDB = async (req, res, next) => {
  try {
    await connectDB();
  } catch (error) {
    console.error("Error in connecting to MongoDB:", error.message);
    return res.status(503).json({ message: "Database is unavailable, please try again shortly" });
  }
  next();
};
