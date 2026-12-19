export type AppRoute =
  | 'home'
  | 'knowledge'
  | 'exercises'
  | 'programs'
  | 'skills'
  | 'planner'
  | 'progress'
  | 'nutrition'
  | 'community'
  | 'challenges'
  | 'profile'
  | 'admin'
  | 'support';

export type MuscleGroupKey = 'Ngực' | 'Lưng' | 'Vai' | 'Tay' | 'Bụng' | 'Chân';

export type AnatomyRegion =
  | 'chest'
  | 'lats'
  | 'traps'
  | 'lowerBack'
  | 'delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves';

export type ExerciseAnimationType =
  | 'push_up'
  | 'pull_up'
  | 'row'
  | 'dip'
  | 'pike'
  | 'handstand'
  | 'plank'
  | 'leg_raise'
  | 'l_sit'
  | 'squat'
  | 'lunge'
  | 'calf_raise'
  | 'front_lever'
  | 'planche';

export type DifficultyLevel = 'Cơ bản' | 'Trung bình' | 'Nâng cao' | 'Chuyên sâu';
export type EquipmentType = 'Không dụng cụ' | 'Xà đơn' | 'Xà kép' | 'Parallettes' | 'Ghế / Bục';
export type TrainingGoal = 'Sức mạnh' | 'Tăng cơ' | 'Kỹ năng' | 'Sức bền';

export interface Exercise {
  id: string;
  name: string;
  vietnameseName: string;
  muscleGroup: MuscleGroupKey;
  primaryMuscles: AnatomyRegion[];
  secondaryMuscles: AnatomyRegion[];
  primaryLabel: string;
  secondaryLabel: string;
  equipment: EquipmentType;
  difficulty: DifficultyLevel;
  goal: TrainingGoal;
  durationMin: number;
  setsReps: string;
  restSec: number;
  steps: string[];
  safetyNote: string;
  animationType: ExerciseAnimationType;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: 'Giới thiệu' | 'Cơ bản' | 'Kỹ thuật' | 'Giải phẫu' | 'Phục hồi' | 'An toàn' | 'Nâng cao';
  readTime: string;
  summary: string;
  keyPoints: string[];
  safetyNote: string;
  body: string[];
  image?: string;
}

export interface ProgramDay {
  day: string;
  focus: string;
  exercises: Array<{ name: string; sets: number; reps: string; restSec: number }>;
}

export interface TrainingProgram {
  id: string;
  levelCode: 'Beginner' | 'Intermediate' | 'Advanced' | 'Elite';
  title: string;
  subtitle: string;
  durationWeeks: number;
  sessionsPerWeek: number;
  sessionMinutes: number;
  goals: string[];
  graduationCriteria: string;
  schedule: ProgramDay[];
}

export interface SkillProgressionStep {
  id: string;
  name: string;
  target: string;
  cue: string;
}

export interface CalisthenicsSkill {
  id: string;
  name: string;
  difficulty: string;
  category: 'Kéo' | 'Đẩy' | 'Cân bằng' | 'Core';
  summary: string;
  image?: string;
  animationType: ExerciseAnimationType;
  primaryMuscles: AnatomyRegion[];
  secondaryMuscles: AnatomyRegion[];
  steps: SkillProgressionStep[];
}

export interface WorkoutItem {
  id: string;
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  restSec: number;
}

export type DayOfWeek = 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'T7' | 'CN';

export interface WeeklyWorkoutDay {
  dayOfWeek: DayOfWeek;
  focus: string;
  items: WorkoutItem[];
  completed: boolean;
}

export interface WorkoutLogEntry {
  id: string;
  title: string;
  dayOfWeek: string;
  durationMin: number;
  totalSets: number;
  xpEarned: number;
  note?: string;
  createdAtLabel: string;
}

export interface ProgressEntry {
  id: string;
  dateLabel: string;
  weightKg: number;
  heightCm?: number;
  chestCm?: number;
  waistCm?: number;
  armCm?: number;
  bodyFatPct?: number;
  maxPushUp: number;
  maxPullUp: number;
  maxDip: number;
  plankSec: number;
  lSitSec: number;
  handstandSec: number;
  note?: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  days: number;
  xpReward: number;
  target: string;
  description: string;
  difficulty: DifficultyLevel;
}

export interface AchievementBadge {
  id: string;
  title: string;
  condition: string;
  xpBonus: number;
}

export interface CommunityPostItem {
  id: string;
  authorId: string;
  authorName: string;
  group: 'Người mới' | 'Muscle Up' | 'Planche' | 'Front Lever' | 'Handstand' | 'Street Workout VN';
  title: string;
  body: string;
  likesCount: number;
  commentsCount: number;
  status: 'active' | 'flagged' | 'removed';
  createdAtLabel: string;
  image?: string;
  comments?: Array<{ id: string; authorName: string; text: string; createdAtLabel: string }>;
}

export interface LeaderboardMember {
  uid: string;
  displayName: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Elite';
  xp: number;
  streakDays: number;
}

export interface UserProfileState {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  age: number;
  heightCm: number;
  weightKg: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Elite';
  goal: string;
  xp: number;
  streakDays: number;
  privacyPublic: boolean;
  joinedLabel: string;
  favorites: string[];
  completedSkills: string[];
  completedChallenges: string[];
}

export interface CatalogCustomItem {
  id: string;
  itemType: 'exercise' | 'article' | 'challenge' | 'program';
  title: string;
  category: string;
  difficulty?: string;
  summary: string;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  postId: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAtLabel: string;
}

export const GENERATED_IMAGES = {
  heroMuscleUp: '/src/assets/images/hero_muscle_up_1797683233717.jpg',
  skillFrontLever: '/src/assets/images/skill_front_lever_1797683233329.jpg',
  skillHandstand: '/src/assets/images/skill_handstand_1797683233768.jpg',
  skillPlanche: '/src/assets/images/skill_planche_1797683231619.jpg',
  nutritionMealPrep: '/src/assets/images/nutrition_meal_prep_1797683233285.jpg',
  communityPark: '/src/assets/images/community_workout_park_1797683235603.jpg',
} as const;
