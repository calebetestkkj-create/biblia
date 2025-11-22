import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize the client with the API Key from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeVerse = async (verseQuery: string): Promise<AnalysisResult> => {
  try {
    // We use gemini-2.5-flash for fast, high-quality text generation with grounding capabilities.
    const modelId = 'gemini-2.5-flash';

    const systemInstruction = `
      Você é um teólogo erudito, historiador bíblico e linguista especialista (Hebraico/Grego).
      
      Sua tarefa é explicar versículos bíblicos solicitados pelo usuário.
      
      Estruture sua resposta da seguinte maneira (use Markdown para formatação):
      
      1.  **Texto do Versículo**: Cite o versículo (ou versículos) em uma versão popular (NVI ou Almeida).
      2.  **Contexto Imediato e Histórico**: O que está acontecendo no capítulo? Quem escreveu? Para quem? Qual o cenário cultural?
      3.  **Análise Linguística**: Destaque 1 ou 2 palavras-chave no original (Hebraico para AT, Grego para NT) e explique seu significado profundo.
      4.  **Significado Teológico**: Qual a doutrina ou ensinamento principal?
      5.  **Aplicação Prática**: Como isso se aplica à vida hoje?
      
      Use a ferramenta Google Search para encontrar referências em comentários bíblicos respeitados, enciclopédias bíblicas e estudos acadêmicos para embasar sua explicação.
      
      IMPORTANTE: Mantenha um tom respeitoso, acadêmico mas acessível, e inspirador.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: verseQuery,
      config: {
        systemInstruction: systemInstruction,
        // Grounding is crucial here for "real sources"
        tools: [{ googleSearch: {} }], 
        temperature: 0.7,
      },
    });

    const text = response.text || "Não foi possível gerar uma explicação no momento.";
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;

    return {
      text,
      groundingMetadata: groundingMetadata as any, // Type assertion for internal handling
    };

  } catch (error) {
    console.error("Erro ao analisar versículo:", error);
    throw error;
  }
};