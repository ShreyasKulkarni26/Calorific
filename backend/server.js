const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://calorific-vgs3.vercel.app/",
    ],
  })
);

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

async function analyzeFood(food) {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",

    contents: `Analyze this meal and estimate calories:

${food}`,

    config: {
      responseMimeType: "application/json",

      responseSchema: {
        type: "object",

        properties: {
          foods: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                quantity: { type: "number" },
                calories: { type: "number" },
              },
              required: ["name", "quantity", "calories"],
            },
          },

          totalCalories: {
            type: "number",
          },
        },

        required: ["foods", "totalCalories"],
      },
    },
  });

  return JSON.parse(response.text);
}

app.get("/analyze-food", async (req, res) => {
  try {
    const food = req.query.food;

    if (!food) {
      return res.send(
        "Try: /analyze-food?food=2 eggs and a banana"
      );
    }

    const result = await analyzeFood(food);

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI request failed" });
  }
});

app.post("/analyze-food", async (req, res) => {
  try {
    const food = req.body.food;

    if (!food) {
      return res.status(400).json({
        error: "Please provide food.",
      });
    }

    const result = await analyzeFood(food);

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI request failed" });
  }
});


app.post("/food-entry", async (req, res) => {
  try {
    const { food, quantity, calories } = req.body;

    const { data, error } = await supabase
      .from("food_entries")
      .insert({
        food,
        quantity,
        calories,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);

      return res.status(500).json({
        error: "Could not save food entry",
      });
    }

    res.json(data);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Server error",
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});