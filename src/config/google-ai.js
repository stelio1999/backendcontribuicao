// backend/src/config/google-ai.js
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

export const getAIModel = () => {
  return genAI.getGenerativeModel({
    // Use este identificador exato para o modelo
    model: 'gemini-3.1-flash-lite' //500 por dia
    //model: 'gemini-2.5-flash' //20 por dia
  });
};

export default genAI;