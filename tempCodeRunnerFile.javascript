const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend is working!");
});

app.post("/analyze", (req, res) => {
  const { mood, symptoms } = req.body;

  let result = "✅ Normal";

  if (
    mood.toLowerCase().includes("sad") ||
    symptoms.toLowerCase().includes("pain")
  ) {
    result = "⚠️ Possible PMS/PCOS risk";
  }

  res.json({ result });
});

app.listen(5000, () => {
  console.log("✅ Server running on http://localhost:5000");
});