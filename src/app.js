require("dotenv").config();

const express = require("express");
const app = express();

const connectDB = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const allowedOrigins = [
  "http://localhost:5173",
  "https://devtinder-web-ayush.vercel.app",
];

const PORT = process.env.PORT || 7777;

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());
app.use(cookieParser());

const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);

app.get("/", (req, res) => {
  res.send("DevTinder API is running!");
});

const startServer = async () => {
  try {
    await connectDB();

    console.log("Database connected succssfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is listening on port ${PORT}`);
    });
  } catch (err) {
    console.log("Database connection failed: ", err);
    process.exit(1);
  }
};

startServer();
