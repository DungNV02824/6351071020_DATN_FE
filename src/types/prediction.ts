// /**
//  * Prediction Result Types
//  * Type definitions for health prediction results page
//  */

// // ===============================
// // Prediction Result Levels
// // ===============================

// export type PredictionLevel =
//   | 'Insufficient_Weight'
//   | 'Normal_Weight'
//   | 'Overweight_Level_I'
//   | 'Overweight_Level_II'
//   | 'Obesity_Type_I'
//   | 'Obesity_Type_II'
//   | 'Obesity_Type_III';

// export interface PredictionResult {
//   level: PredictionLevel;
//   confidence: number; // 0-100 percentage
//   bmi: number;
//   status: string; // Display text like "Normal Weight"
//   reliability: 'high' | 'medium' | 'low';
// }

// // ===============================
// // Health Metrics
// // ===============================

// export interface HealthMetric {
//   label: string;
//   value: number;
//   unit: string;
//   icon?: string;
// }

// export interface HealthMetrics {
//   weight: HealthMetric;
//   bmi: HealthMetric;
//   height: HealthMetric;
// }

// // ===============================
// // Health Analysis
// // ===============================

// export interface HealthAnalysis {
//   paragraphs: string[];
// }

// // ===============================
// // Diet Plan
// // ===============================

// export interface MealItem {
//   name: string;
//   calories: number;
//   count: number;
//   unit: string;
//   description?: string;
// }

// export interface DailyMealPlan {
//   day: number; // 1-7
//   breakfast: MealItem[];
//   lunch: MealItem[];
//   dinner: MealItem[];
//   recommendedFoods: string;
//   foodsToLimit: string;
// }

// export interface DietPlan {
//   weeklyPlans: DailyMealPlan[];
// }

// // ===============================
// // Workout Plan
// // ===============================

// export interface ExerciseItem {
//   name: string;
//   sets?: number;
//   reps?: number;
//   duration?: number;
//   unit?: string;
//   description?: string;
// }

// export interface DailyWorkoutPlan {
//   day: number; // 1-7
//   name?: string;
//   exercises: ExerciseItem[];
// }

// export interface WorkoutPlan {
//   weeklyPlans: DailyWorkoutPlan[];
//   disclaimer?: string;
// }

// // ===============================
// // User Input Data (for display)
// // ===============================

// export interface UserInputData {
//   // Demographics
//   name: string;
//   gender: string; // Display text
//   age: number;
//   height: number;
//   weight: number;
//   familyHistory: string;

//   // Eating habits
//   highCalorieFood: string;
//   vegetableFrequency: string;
//   waterIntake: string;
//   mainMeals: number;
//   snackFrequency: string;

//   // Activity habits
//   physicalActivity: string;
//   screenTime: string;
//   transportation: string;

//   // Other habits
//   smoking: string;
//   alcohol: string;
// }

// // ===============================
// // Complete Prediction Result Data
// // ===============================

// export interface PredictionResultData {
//   id?: string;
//   timestamp?: string;
//   userInput: UserInputData;
//   prediction: PredictionResult;
//   healthMetrics: HealthMetrics;
//   healthAnalysis: HealthAnalysis;
//   dietPlan: DietPlan;
//   workoutPlan: WorkoutPlan;
// }

// // ===============================
// // API Request/Response Types
// // ===============================

// export interface PredictionAPIRequest {
//   name: string;
//   gender: string;
//   age: number;
//   height: number;
//   weight: number;
//   family_history: boolean;
//   FAF: number;
//   TUE: number;
//   NCP: number;
//   FCVC: number;
//   CH2O: number;
//   FAVC: number;
//   CALC: number;
//   CAEC: number;
//   MTRANS_Calorie: number;
// }

// export type PredictionAPIResponse = PredictionResultData;
import { z } from 'zod';

// API Configuration
const API_URL        = 'http://127.0.0.1:8000/api/v1/diagnosis/full-report';
const LRC_IMAGE_API  = 'http://127.0.0.1:8000/api/predict_analysis_image';
const LRC_DATA_API   = 'http://127.0.0.1:8000/api/predict_analysis_data';
const CEPH_AI_API    = 'http://127.0.0.1:8000/api/ceph_ai_analysis';

// Interfaces
export interface ReportSummary {
  total_teeth: number;
  healthy: number;
  cavities: number;
  needs_treatment: number;
}

export interface ToothAnalysis {
  tooth_number: string;
  tooth_bbox: [number, number, number, number];
  issues: { issue_name: string; confidence: number; status: string }[];
}

export interface LandmarkPoint {
  name: string;
  x: number;
  y: number;
}

export interface CephAnalysis {
  landmarks: LandmarkPoint[];
  metrics: { SNA: number; SNB: number; ANB: number };
  conclusion: string;
  conclusion_detail: string;
}

export interface CephAiAnalysis {
  skeletal_summary: string;
  sna_interpretation: string;
  snb_interpretation: string;
  anb_interpretation: string;
  clinical_implications: string[];
  treatment_plan: string[];
  severity: 'low' | 'medium' | 'high';
}

export interface FullReportResponse {
  summary: ReportSummary;
  panoramic_analysis: ToothAnalysis[];
  ceph_analysis: CephAnalysis | null;
  consultation: {
    overall_assessment: string[];
    main_issues: { issue: string; detail: string; recommendation: string }[];
  };
  teeth_details: any[];
}

export interface LrcAnalysis {
  angles: { SNA: number; SNB: number; ANB: number };
  diagnosis: string;
}