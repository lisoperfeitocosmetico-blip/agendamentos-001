import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY;
// Initialize safely, handling potential missing key gracefully in the UI layer
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateAgendaSuggestion = async (title: string, context: string): Promise<string> => {
  if (!ai) {
    throw new Error("API Key não configurada.");
  }

  try {
    const prompt = `
      Crie uma pauta de reunião estruturada e profissional para uma reunião com o título: "${title}".
      Contexto adicional: "${context}".
      
      A saída deve ser formatada em Markdown simples (listas com bolinhas ou números).
      Seja conciso, direto e organizado.
      Inclua:
      1. Objetivo Principal
      2. Tópicos de Discussão (3-5 itens)
      3. Definição de Próximos Passos
      
      Não adicione saudações ou texto extra fora da pauta.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Não foi possível gerar a pauta.";
  } catch (error) {
    console.error("Erro ao gerar pauta:", error);
    throw new Error("Falha ao conectar com a IA.");
  }
};