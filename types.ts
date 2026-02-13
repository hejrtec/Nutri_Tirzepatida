
export enum FoodClassification {
  IN_NATURA = 'In Natura ou Minimamente Processado',
  PROCESSED = 'Processado',
  ULTRA_PROCESSED = 'Ultraprocessado'
}

export interface FoodItem {
  name: string;
  estimatedPortion: string;
  calories: number;
  classification: FoodClassification;
  nutrients: {
    carbs: number; // Mudando para número para facilitar somatória
    protein: number;
    fats: number;
    weightG: number;
  };
}

export interface AnalysisResult {
  items: FoodItem[];
  totalCalories: number;
  totalProteinG: number;
  totalFatG: number;
  totalCarbsG: number;
  totalWeightG: number;
  guiaAlimentarGuidance: string;
  tacoSourceNote: string;
  healthRating: number;
  suggestions: string[];
}

export interface LogEntry extends AnalysisResult {
  id: string;
  timestamp: number;
  dateStr: string; // YYYY-MM-DD para filtragem fácil
  type: 'IMAGE' | 'TEXT' | 'AUDIO';
}

export type AppStatus = 'IDLE' | 'ANALYZING' | 'SUCCESS' | 'ERROR' | 'HISTORY';