import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper to initialize Gemini SDK safely on server-side
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Route: Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Design.com AI Studio" });
  });

  // API Route: AI Logo Generator / Concept Suite
  app.post("/api/ai/generate-logo-ideas", async (req, res) => {
    try {
      const { companyName = "Aura", industry = "Technology", style = "Modern & Minimalist", description = "", primaryColor = "" } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          status: "fallback",
          ideas: [
            {
              title: `${companyName} Spark`,
              slogan: `Next-Gen ${industry}`,
              iconName: "Zap",
              primaryColor: primaryColor || "#6366F1",
              secondaryColor: "#06B6D4",
              accentColor: "#F43F5E",
              fontFamily: "Plus Jakarta Sans",
              layout: "horizontal",
              conceptReasoning: "A vibrant energy spark paired with clean sans-serif typography for maximum versatility."
            },
            {
              title: `${companyName} Crest`,
              slogan: "Excellence in Motion",
              iconName: "Crown",
              primaryColor: "#0F172A",
              secondaryColor: "#E2E8F0",
              accentColor: "#38BDF8",
              fontFamily: "Playfair Display",
              layout: "badge",
              conceptReasoning: "Classic luxury crest with modern line art geometry and regal serif lettering."
            },
            {
              title: `${companyName} Orbit`,
              slogan: "Connecting What Matters",
              iconName: "Orbit",
              primaryColor: "#0D9488",
              secondaryColor: "#F59E0B",
              accentColor: "#10B981",
              fontFamily: "Space Grotesk",
              layout: "vertical",
              conceptReasoning: "Dynamic orbital ring structure suited for innovative forward-thinking brands."
            },
            {
              title: `${companyName} Prism`,
              slogan: "Shaping Tomorrow",
              iconName: "Gem",
              primaryColor: "#8B5CF6",
              secondaryColor: "#EC4899",
              accentColor: "#3B82F6",
              fontFamily: "Outfit",
              layout: "horizontal",
              conceptReasoning: "Geometric faceted jewel symbolizing clarity, durability, and multidimensional value."
            }
          ]
        });
      }

      const prompt = `Generate 4 distinct, high-quality logo design concepts for a brand named "${companyName}".
Industry context: ${industry}
Style preference: ${style}
Description: ${description || 'Clean, catchy, professional'}
Preferred color palette: ${primaryColor || 'Harmonious modern colors'}

Return JSON containing an array "ideas". Each idea must have:
- title: string name of concept
- slogan: short catchy business slogan
- iconName: choose a valid Lucide icon name (e.g. Zap, Sparkles, Layers, Globe, Shield, Feather, Cpu, Briefcase, Compass, Hexagon, CircleDot, Crown, Flame, Rocket, Triangle, Aperture, Gem, Box, Infinity, Target, Orbit, Heart, Code, Camera, Diamond)
- primaryColor: hex color
- secondaryColor: hex color
- accentColor: hex color
- fontFamily: font name (e.g. "Plus Jakarta Sans", "Playfair Display", "Space Grotesk", "Cinzel", "Outfit", "Syne")
- layout: "horizontal" | "vertical" | "badge" | "icon-only"
- conceptReasoning: 1 sentence justification for colors, icon, and font.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ideas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    slogan: { type: Type.STRING },
                    iconName: { type: Type.STRING },
                    primaryColor: { type: Type.STRING },
                    secondaryColor: { type: Type.STRING },
                    accentColor: { type: Type.STRING },
                    fontFamily: { type: Type.STRING },
                    layout: { type: Type.STRING },
                    conceptReasoning: { type: Type.STRING }
                  },
                  required: ["title", "slogan", "iconName", "primaryColor", "secondaryColor", "accentColor", "fontFamily", "layout", "conceptReasoning"]
                }
              }
            },
            required: ["ideas"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({ status: "success", ideas: parsed.ideas || [] });
    } catch (err: any) {
      console.error("AI Logo Generation Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate AI logo concepts" });
    }
  });

  // API Route: AI Slogans & Taglines
  app.post("/api/ai/generate-slogans", async (req, res) => {
    try {
      const { companyName = "Aura", industry = "General", keywords = "" } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          slogans: [
            `Empowering ${industry} for Tomorrow`,
            `Precision. Passion. ${companyName}.`,
            `The Next Era of ${industry}`,
            `Simply Smarter ${companyName}`,
            `Design That Delivers Results`,
            `Innovate Without Limits`
          ]
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Provide 6 modern, memorable business taglines for company "${companyName}" in industry "${industry}". Keywords: ${keywords}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              slogans: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["slogans"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({ slogans: parsed.slogans || [] });
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to generate taglines" });
    }
  });

  // Vite middleware for development vs static serve for prod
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
    console.log(`Design.com server live on http://0.0.0.0:${PORT}`);
  });
}

startServer();
