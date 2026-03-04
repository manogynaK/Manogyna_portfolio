import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });
import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Modality } from '@google/genai';

const app = express();
app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] }));
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY || '';

app.post('/api/generate-tour', async (req, res) => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a sophisticated, sharply witty tour script for K. Sai Manogyna's portfolio.
    
    Context:
    - Name: Sai Manogyna
    - Persona: An AI Architect who views data like a filmmaker views scenes.
    - Projects: Emotale, Steel Plant Logistics, Water Quality.
    - Tone: Cool, minimalist, high-intellect humor.
    - Format: One punchy paragraph (approx 70 words). 
    - Mandatory Opening: "Initializing session. Scanning the computational aesthetics of Manogyna's mind. Warning: High-density intelligence ahead."
    - Technical highlights: Joke about why a 9.13 CGPA is basically a rounding error in a multiverse of perfection. Mention that unlike common chat bots, she actually trains her own gradients.
    - Closing: "Please refrain from touching the weights; they are currently in a delicate state of convergence."`,
    });
    const text = response.text || 'Initializing session. Welcome to the computational archive.';
    res.json({ text });
  } catch (err) {
    console.error('Generate tour error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/speak', async (req, res) => {
  try {
    const { text } = req.body;
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    const base64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || '';
    res.json({ base64 });
  } catch (err) {
    console.error('Speak error:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.API_PORT || 3001;
app.listen(PORT, () => console.log(`API server running on http://localhost:${PORT}`));
