import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

async function listModels() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_AI_API_KEY}`
    );

    const data = await response.json();

    console.log(data.models.map(model => model.name));

  } catch (err) {
    console.error(err);
  }
}

listModels();