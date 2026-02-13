
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, FoodClassification, FoodItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
  Você é o assistente do Nutri Hélio Junior, um nutricionista brasileiro especialista na Tabela TACO e no Guia Alimentar para a População Brasileira (2014).
  Sua tarefa é analisar refeições (imagem, texto ou áudio) e retornar dados estruturados precisos.
  
  REGRAS DE CÁLCULO:
  1. Identifique cada alimento e estime seu peso em gramas.
  2. Use a TACO para calcular Calorias, Proteínas (g), Carboidratos (g) e Gorduras (g).
  3. Classifique conforme o Guia Alimentar (In Natura, Processado ou Ultraprocessado).
  
  IMPORTANTE: Todos os valores nutricionais (carbs, protein, fats, weightG) devem ser NÚMEROS (gramas).
  Calcule os TOTAIS da refeição somando cada item.
`;

const FOOD_ITEM_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    estimatedPortion: { type: Type.STRING, description: "Ex: 100g ou 1 concha" },
    calories: { type: Type.NUMBER },
    classification: { type: Type.STRING, enum: Object.values(FoodClassification) },
    nutrients: {
      type: Type.OBJECT,
      properties: {
        carbs: { type: Type.NUMBER },
        protein: { type: Type.NUMBER },
        fats: { type: Type.NUMBER },
        weightG: { type: Type.NUMBER }
      },
      required: ['carbs', 'protein', 'fats', 'weightG']
    }
  },
  required: ['name', 'estimatedPortion', 'calories', 'classification', 'nutrients']
};

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      items: FOOD_ITEM_SCHEMA
    },
    totalCalories: { type: Type.NUMBER },
    totalProteinG: { type: Type.NUMBER },
    totalFatG: { type: Type.NUMBER },
    totalCarbsG: { type: Type.NUMBER },
    totalWeightG: { type: Type.NUMBER },
    guiaAlimentarGuidance: { type: Type.STRING },
    tacoSourceNote: { type: Type.STRING },
    healthRating: { type: Type.NUMBER },
    suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ['items', 'totalCalories', 'totalProteinG', 'totalFatG', 'totalCarbsG', 'totalWeightG', 'guiaAlimentarGuidance', 'tacoSourceNote', 'healthRating', 'suggestions']
};

export const analyzePlate = async (base64Image: string): Promise<AnalysisResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: "Analise este prato detalhadamente para o Nutri Hélio Junior." }
      ]
    },
    config: { systemInstruction: SYSTEM_INSTRUCTION, responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA }
  });
  return JSON.parse(response.text!) as AnalysisResult;
};

export const analyzeTextFood = async (textDescription: string): Promise<AnalysisResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [{ text: `Analise para o Nutri Hélio Junior: "${textDescription}"` }]
    },
    config: { systemInstruction: SYSTEM_INSTRUCTION, responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA }
  });
  return JSON.parse(response.text!) as AnalysisResult;
};

export const analyzeAudioFood = async (base64Audio: string): Promise<AnalysisResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'audio/wav', data: base64Audio } },
        { text: "O usuário descreveu sua refeição no áudio. Analise nutricionalmente para o Nutri Hélio Junior." }
      ]
    },
    config: { systemInstruction: SYSTEM_INSTRUCTION, responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA }
  });
  return JSON.parse(response.text!) as AnalysisResult;
};

export const searchFoodInTaco = async (foodName: string): Promise<FoodItem> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [{ text: `Pesquise estritamente na Tabela TACO os valores nutricionais para: "${foodName}". Retorne Calorias, Carboidratos, Proteínas e Gorduras para uma porção padrão (100g ou 1 unidade).` }]
    },
    config: { 
      systemInstruction: "Você é um especialista em TACO. Extraia dados nutricionais precisos e retorne em JSON. Certifique-se de que os campos carbs, protein, fats e weightG dentro de nutrients sejam preenchidos com os valores da tabela.", 
      responseMimeType: "application/json", 
      responseSchema: FOOD_ITEM_SCHEMA 
    }
  });
  return JSON.parse(response.text!) as FoodItem;
};
