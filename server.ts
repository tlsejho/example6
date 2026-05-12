import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Proxy for Gemini (Security Layer) ---
  app.post("/api/ai/seating", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
      }

      const genAI = new GoogleGenAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const { students, rows, cols, constraints } = req.body;

      // This is a placeholder for actual AI logic if you want Gemini to decide the seating.
      // For now, it just returns a success message to prove the server-side key access.
      // We can implement complex constraint solving here using AI in the future.
      
      const prompt = `
        좌석 배치를 도와주세요. 
        학생 정보: ${JSON.stringify(students)}
        그리드: ${rows}행 x ${cols}열
        제약 사항: ${JSON.stringify(constraints)}
        
        학생들이 가장 만족할 만한 배치 순서를 JSON 배열([studentId, ...])로 제안해줘.
      `;

      // const result = await model.generateContent(prompt);
      // const responseText = result.response.text();
      
      res.json({ 
        message: "Server received the request. Your API Key is safe on the backend.",
        status: "connected"
      });
    } catch (error: any) {
      console.error("AI Proxy Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // --- Vite / Static Handling ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
