
import { GoogleGenAI, Type } from "@google/genai";
import { ExtractionResult } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export async function extractPatientData(dataUrl: string): Promise<ExtractionResult> {
  // Verificar se a API key está configurada
  if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
    throw new Error(
      "⚠️ API do Google Gemini não configurada!\n\n" +
      "Para extrair dados automaticamente de PDF/Imagem, você precisa:\n" +
      "1. Obter uma chave gratuita em: https://aistudio.google.com/app/apikey\n" +
      "2. Editar o arquivo .env.local\n" +
      "3. Substituir PLACEHOLDER_API_KEY pela sua chave\n" +
      "4. Reiniciar o servidor (Ctrl+C e npm run dev)\n\n" +
      "💡 Alternativa: Use o botão MANUAL para adicionar pacientes sem API."
    );
  }

  const model = 'gemini-3-flash-preview';

  const matches = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!matches) {
    throw new Error("Formato de arquivo inválido. O arquivo deve ser um PDF ou uma Imagem.");
  }

  const mimeType = matches[1];
  const base64Data = matches[2];

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            {
              text: "Você é um assistente de laboratório clínico. Analise este documento (PDF ou Imagem) que é um MAPA DE TRABALHO. Extraia a lista de pacientes. Procure por números de identificação (IDs ou LAP) e os respectivos nomes. Retorne um JSON com o campo 'patients' sendo uma lista de objetos com 'id' (string) e 'name' (string). Se não encontrar nada, retorne uma lista vazia."
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            patients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING }
                },
                required: ["id", "name"]
              }
            }
          },
          required: ["patients"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("O servidor de IA não retornou dados. Tente uma imagem mais nítida ou outro PDF.");
    }

    const result = JSON.parse(text) as ExtractionResult;

    if (!result.patients || result.patients.length === 0) {
      throw new Error("Não foi possível encontrar pacientes neste documento. Tente inserir manualmente.");
    }

    return result;
  } catch (error: any) {
    console.error("Gemini Error:", error);

    // Erros específicos da API
    if (error.message?.includes("API key not valid") || error.message?.includes("INVALID_ARGUMENT")) {
      throw new Error(
        "🔑 Chave da API inválida!\n\n" +
        "A chave configurada no .env.local não é válida.\n\n" +
        "Solução:\n" +
        "1. Acesse: https://aistudio.google.com/app/apikey\n" +
        "2. Crie ou copie uma chave válida\n" +
        "3. Atualize o arquivo .env.local\n" +
        "4. Reinicie o servidor\n\n" +
        "💡 Ou use o botão MANUAL para adicionar pacientes."
      );
    }

    if (error.message?.includes("fetch")) {
      throw new Error(
        "🌐 Erro de conexão!\n\n" +
        "Não foi possível conectar ao servidor do Google Gemini.\n\n" +
        "Verifique:\n" +
        "• Sua conexão com a internet\n" +
        "• Se a chave da API está configurada corretamente\n\n" +
        "💡 Use o botão MANUAL como alternativa."
      );
    }

    // Se já é uma mensagem customizada nossa, repassa
    if (error.message?.includes("⚠️") || error.message?.includes("🔑")) {
      throw error;
    }

    throw new Error(error.message || "Erro desconhecido ao processar o arquivo.");
  }
}
