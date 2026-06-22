import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import ruleRoutes from "./routes/ruleRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("AI-Assisted Rule Onboarding POC backend is running.");
});

app.use("/api", ruleRoutes);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);

  if (!process.env.OPENAI_API_KEY) {
    console.warn(
      "Warning: OPENAI_API_KEY is not set. Rule generation will fail until it is configured."
    );
  }
});
