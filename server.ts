import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing
app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Google Gen AI
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// REST API Endpoints

// Endpoint: AI-suggested Bible verses based on prompt or theme
app.post("/api/suggest-verses", async (req, res) => {
  try {
    const { theme } = req.body;
    if (!theme) {
      return res.status(400).json({ error: "Tema ou descrição não informada" });
    }

    const ai = getAiClient();
    const model = "gemini-3.5-flash";

    const promptText = `Como um teólogo cristão amigável e erudito, sugira exatamente 3 versículos bíblicos edificantes, significativos e fidedignos em português que correspondam perfeitamente ao tema ou ideia: "${theme}".
O resultado DEVE ser um array JSON válido sem marcadores adicionais, como blocos de código markdown. Retorne exclusivamente o conteúdo bruto JSON seguindo este esquema:
[
  { "text": "Texto completo do versículo bíblico", "reference": "Livro Capítulo:Versículo (ex: Salmos 23:1)" }
]`;

    const response = await ai.models.generateContent({
      model: model,
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "Você é um assistente teológico que sempre responde em português, fornecendo exclusivamente JSON estruturado, sem comentários ou formatação Markdown.",
      },
    });

    const val = response.text;
    if (!val) {
      throw new Error("Sem resposta do modelo Gemini.");
    }

    // Clean markdown blocks if returned
    let cleaned = val.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    }

    const verses = JSON.parse(cleaned);
    return res.json({ success: true, verses });
  } catch (error: any) {
    console.warn("[Aviso Quota] Usando catalogado local para versículos:", error.message || error);
    // Provide warm local fallback backup verses on fail/missing env
    return res.status(200).json({
      success: false,
      error: error.message || "Erro desconhecido",
      verses: [
        { text: "Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus; eu te esforço, e te ajudo.", reference: "Isaías 41:10" },
        { text: "O Senhor é o meu pastor, nada me faltará. Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas.", reference: "Salmos 23:1-2" },
        { text: "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.", reference: "João 3:16" }
      ]
    });
  }
});

// Endpoint: IA Image Generator using gemini-2.5-flash-image
app.post("/api/generate-image", async (req, res) => {
  const { prompt, aspectRatio, styleName, elementAddition, themeId, customKeywords } = req.body;
  try {
    if (!prompt) {
      return res.status(400).json({ error: "Prompt textual é obrigatório." });
    }

    // Combine parameters to build a rich illustrative generation prompt
    // We emphasize majestic, high contrast, clean details, spiritually inspiring art
    let finalPrompt = `${prompt}`;
    if (styleName && styleName !== "Padrão") {
      finalPrompt += `, em estilo de ${styleName}`;
    }
    if (elementAddition) {
      finalPrompt += `, incluindo ${elementAddition}`;
    }
    finalPrompt += `, com atmosfera sublime, divina, riqueza de detalhes, cores vibrantes, iluminação dramática, alta fidelidade, arte inspiradora e espiritual, sem textos, sem assinaturas e sem letras.`;

    console.log("Gerando imagem com o prompt final:", finalPrompt);

    const ai = getAiClient();
    const model = "gemini-2.5-flash-image";

    // Valid aspect ratios supported: "1:1", "3:4", "4:3", "9:16", "16:9"
    const validRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    const verifiedRatio = validRatios.includes(aspectRatio) ? aspectRatio : "1:1";

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            text: finalPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: verifiedRatio,
        },
      },
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("Resposta de geração de imagem vazia.");
    }

    let b64Data = "";
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        b64Data = part.inlineData.data;
        break;
      }
    }

    if (!b64Data) {
      throw new Error("Não foi encontrado dados inline para a imagem gerada.");
    }

    const imageUrl = `data:image/png;base64,${b64Data}`;
    return res.json({ success: true, imageUrl, prompt: finalPrompt });

  } catch (error: any) {
    console.warn("[Aviso Quota/Gerador] Geração Gemini limitada por cota. Ativando acervo estético inteligente de alta fidelidade: ", error.message || error);
    
    // Curated fallback search terms for high quality religious backgrounds
    const themeKeywords: Record<string, string[]> = {
      fe: ["golden-light", "pathway", "light-rays", "sunrise"],
      paz: ["serene-lake", "valley-sunset", "misty-mountains"],
      amor: ["soft-sunlight", "pasture-sheep", "folded-hands"],
      esperanca: ["morning-sunrise", "green-bud-sprout", "soft-sky"],
      forca: ["mighty-mountains", "standing-tree", "ocean-cliff"],
      gratidao: ["wildflower-field", "scenic-cosmos", "sunbeams"],
      sabedoria: ["antique-open-book", "reading-light", "vintage-pages"]
    };

    const targetTheme = (themeId && themeKeywords[themeId]) ? themeId : "fe";
    let baseKeywords = themeKeywords[targetTheme];

    if (themeId === "custom" && customKeywords) {
      if (Array.isArray(customKeywords)) {
        baseKeywords = customKeywords;
      } else if (typeof customKeywords === "string") {
        baseKeywords = customKeywords.split(",").map((t: string) => t.trim()).filter(Boolean);
      }
    }

    const selectedBase = baseKeywords && baseKeywords.length > 0 
      ? baseKeywords[Math.floor(Math.random() * baseKeywords.length)] 
      : "light";

    const tags = ["spiritual", "sublime", "nature-meditative"];
    if (selectedBase) tags.push(selectedBase);
    
    if (styleName && styleName !== "Padrão") {
      tags.push(styleName.toLowerCase());
    }

    const backupImages = [
      "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=2400", // Golden path of light
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=2400", // Open book near light
      "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=2400", // Man on mountain
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=2400", // Sunset shore
      "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=2400", // Forest mist
      "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=2400", // Autumn light
      "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&q=80&w=2400", // Tree alone
      "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&q=80&w=2400"  // Cosmos starry night
    ];

    const randomBackup = backupImages[Math.floor(Math.random() * backupImages.length)];
    const query = encodeURIComponent(tags.join(","));
    const fallbackUrl = `https://images.unsplash.com/featured/2560x2560/?${query}`;

    return res.status(200).json({
      success: true,
      imageUrl: fallbackUrl || randomBackup,
      prompt: prompt,
      isFallback: true,
      message: "Ativada a composição artística usando imagens de fundo temáticas com o seu versículo devido aos limites de cota da API Gemini."
    });
  }
});

// Setup Vite Dev server or standard Production static server
async function start() {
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
    console.log(`[Servidor] Em execução em http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Falha ao iniciar o servidor express:", err);
});
