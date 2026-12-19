export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type NutritionGoal = 'cut' | 'maintain' | 'bulk';
export type BiologicalSex = 'male' | 'female';

export interface BmiResult {
  bmi: number;
  category: 'Thiếu cân' | 'Bình thường' | 'Thừa cân' | 'Béo phì';
}

export interface MacroTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
}

export function calculateBmi(weightKg: number, heightCm: number): BmiResult {
  const safeWeight = Math.max(1, weightKg);
  const heightM = Math.max(0.5, heightCm / 100);
  const bmi = Number((safeWeight / (heightM * heightM)).toFixed(1));
  let category: BmiResult['category'] = 'Bình thường';
  if (bmi < 18.5) category = 'Thiếu cân';
  else if (bmi < 25) category = 'Bình thường';
  else if (bmi < 30) category = 'Thừa cân';
  else category = 'Béo phì';
  return { bmi, category };
}

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export function calculateMacros(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: BiologicalSex;
  activity: ActivityLevel;
  goal: NutritionGoal;
}): MacroTargets {
  const { weightKg, heightCm, age, sex, activity, goal } = params;
  const baseBmr =
    10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
  const bmr = Math.round(Math.max(800, baseBmr));
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIER[activity]);

  const calorieDelta = goal === 'cut' ? -400 : goal === 'bulk' ? 300 : 0;
  const targetCalories = Math.max(1200, tdee + calorieDelta);

  // Calisthenics protein target: 1.8g - 2.2g/kg bodyweight
  const proteinPerKg = goal === 'cut' ? 2.2 : goal === 'bulk' ? 1.8 : 2.0;
  const proteinG = Math.round(weightKg * proteinPerKg);
  const fatG = Math.round((targetCalories * 0.25) / 9);
  const remainingCal = Math.max(0, targetCalories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingCal / 4);
  const waterMl = Math.round(weightKg * 38);

  return { bmr, tdee, targetCalories, proteinG, carbsG, fatG, waterMl };
}

export interface XpLevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
}

export function calculateXpLevel(totalXp: number): XpLevelInfo {
  const xp = Math.max(0, Math.floor(totalXp));
  const xpPerLevel = 500;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const progressPct = Math.round((currentLevelXp / xpPerLevel) * 100);

  let title = 'Tân binh xà đơn';
  if (level >= 10) title = 'Huyền thoại Calisthenics';
  else if (level >= 7) title = 'Bậc thầy trọng lượng';
  else if (level >= 5) title = 'Chiến binh Street Workout';
  else if (level >= 3) title = 'Vận động viên trung cấp';

  return { level, title, currentLevelXp, nextLevelXp: xpPerLevel, progressPct };
}

export function formatTimerSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateCompletionRate(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
}

export function estimateWorkoutVolume(
  items: Array<{ sets: number; reps: string }>,
): { totalSets: number; estimatedMinutes: number } {
  const totalSets = items.reduce((acc, item) => acc + Math.max(0, Number(item.sets) || 0), 0);
  const estimatedMinutes = Math.max(10, Math.round(totalSets * 2.5 + 8));
  return { totalSets, estimatedMinutes };
}

export function sanitizeId(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64) || 'item';
}
