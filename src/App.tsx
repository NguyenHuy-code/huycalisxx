import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Bot, Menu, Moon, Sun, X } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAdminEmail,
  OperationType,
  testConnection,
} from './lib/firebase';
import {
  AppRoute,
  CatalogCustomItem,
  CommunityPostItem,
  DayOfWeek,
  Exercise,
  LeaderboardMember,
  ProgressEntry,
  ReportItem,
  TrainingProgram,
  UserProfileState,
  WeeklyWorkoutDay,
  WorkoutLogEntry,
} from './data/types';
import {
  DEFAULT_WEEKLY_PLAN,
  INITIAL_PROGRESS_SEED,
  SEED_COMMUNITY_POSTS,
  SEED_LEADERBOARD,
} from './data/content';
import { calculateCompletionRate, estimateWorkoutVolume, sanitizeId } from './utils/calisthenicsMath';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { AiCoachPanel } from './components/AiCoachPanel';
import { HomePage } from './pages/HomePage';
import { ExerciseLibraryPage } from './pages/ExerciseLibraryPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { ProgramsPage, SkillsPage } from './pages/ProgramsAndSkillsPage';
import { PlannerPage, ProgressPage } from './pages/PlannerAndProgressPage';
import { NutritionPage } from './pages/NutritionPage';
import { ChallengesPage, CommunityPage } from './pages/CommunityAndChallengesPage';
import { AdminPage, ProfilePage, SupportPage } from './pages/ProfileAdminSupportPage';

const DEFAULT_PROFILE: UserProfileState = {
  uid: 'guest',
  displayName: 'Thành viên HUY CALISXX',
  age: 22,
  heightCm: 173,
  weightKg: 68,
  level: 'Intermediate',
  goal: 'Chinh phục Muscle Up và Front Lever',
  xp: 650,
  streakDays: 7,
  privacyPublic: true,
  joinedLabel: '2026',
  favorites: ['pull-up', 'dips'],
  completedSkills: ['mu-1', 'mu-2'],
  completedChallenges: [],
};

const STORAGE_KEY = 'huy_calisxx_state_v1';

const HEADER_NAV: Array<{ route: AppRoute; label: string }> = [
  { route: 'exercises', label: 'Bài tập' },
  { route: 'programs', label: 'Lộ trình' },
  { route: 'skills', label: 'Kỹ năng' },
  { route: 'planner', label: 'Lịch tập' },
  { route: 'community', label: 'Cộng đồng' },
];

const ALL_MODULES: Array<{ route: AppRoute; label: string }> = [
  { route: 'home', label: 'Trang chủ' },
  { route: 'knowledge', label: 'Kiến thức' },
  { route: 'exercises', label: 'Bài tập 3D' },
  { route: 'programs', label: 'Lộ trình' },
  { route: 'skills', label: 'Kỹ năng' },
  { route: 'planner', label: 'Lịch tập' },
  { route: 'progress', label: 'Theo dõi' },
  { route: 'nutrition', label: 'Dinh dưỡng' },
  { route: 'community', label: 'Cộng đồng' },
  { route: 'challenges', label: 'Thử thách' },
  { route: 'profile', label: 'Hồ sơ' },
  { route: 'admin', label: 'Quản trị' },
  { route: 'support', label: 'Hỗ trợ' },
];

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [routePayload, setRoutePayload] = useState<{ exerciseId?: string; skillId?: string; programId?: string }>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfileState>(DEFAULT_PROFILE);
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyWorkoutDay[]>(DEFAULT_WEEKLY_PLAN);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLogEntry[]>([
    {
      id: 'log-seed-1',
      title: 'Pull – Lưng, tay trước',
      dayOfWeek: 'T3',
      durationMin: 48,
      totalSets: 10,
      xpEarned: 120,
      createdAtLabel: 'Hôm qua',
    },
  ]);
  const [progressRecords, setProgressRecords] = useState<ProgressEntry[]>(INITIAL_PROGRESS_SEED);
  const [waterMl, setWaterMl] = useState(1250);
  const [caloriesConsumed, setCaloriesConsumed] = useState(1400);
  const [posts, setPosts] = useState<CommunityPostItem[]>(SEED_COMMUNITY_POSTS);
  const [leaderboard, setLeaderboard] = useState<LeaderboardMember[]>(SEED_LEADERBOARD);
  const [catalogItems, setCatalogItems] = useState<CatalogCustomItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);

  const isAdmin = isAdminEmail(fbUser?.email, fbUser?.emailVerified);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [darkMode]);

  // Restore local state on boot
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.profile) setProfile((p) => ({ ...p, ...parsed.profile }));
        if (Array.isArray(parsed.weeklyPlan) && parsed.weeklyPlan.length === 7) setWeeklyPlan(parsed.weeklyPlan);
        if (Array.isArray(parsed.workoutLogs)) setWorkoutLogs(parsed.workoutLogs);
        if (Array.isArray(parsed.progressRecords) && parsed.progressRecords.length > 0) setProgressRecords(parsed.progressRecords);
        if (typeof parsed.waterMl === 'number') setWaterMl(parsed.waterMl);
        if (typeof parsed.caloriesConsumed === 'number') setCaloriesConsumed(parsed.caloriesConsumed);
        if (Array.isArray(parsed.posts) && parsed.posts.length > 0) setPosts(parsed.posts);
        if (Array.isArray(parsed.catalogItems)) setCatalogItems(parsed.catalogItems);
        if (Array.isArray(parsed.reports)) setReports(parsed.reports);
      }
    } catch {
      // Ignore invalid localStorage cache
    }
  }, []);

  // Persist local cache whenever core state changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          weeklyPlan,
          workoutLogs,
          progressRecords,
          waterMl,
          caloriesConsumed,
          posts,
          catalogItems,
          reports,
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, weeklyPlan, workoutLogs, progressRecords, waterMl, caloriesConsumed, posts, catalogItems, reports]);

  // Startup Firestore connectivity test + Auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load public collections (bounded queries) once mounted
  useEffect(() => {
    let active = true;
    const loadPublicData = async () => {
      try {
        const lbQuery = query(
          collection(db, 'leaderboard'),
          where('xp', '>=', 0),
          orderBy('xp', 'desc'),
          limit(10),
        );
        const lbSnap = await getDocs(lbQuery);
        if (active && !lbSnap.empty) {
          const remoteLb = lbSnap.docs.map((d) => d.data() as LeaderboardMember);
          setLeaderboard([...remoteLb, ...SEED_LEADERBOARD.filter((s) => !remoteLb.some((r) => r.uid === s.uid))].sort((a, b) => b.xp - a.xp));
        }

        const catQuery = query(
          collection(db, 'catalogItems'),
          where('itemType', 'in', ['exercise', 'article', 'challenge', 'program']),
          limit(50),
        );
        const catSnap = await getDocs(catQuery);
        if (active && !catSnap.empty) {
          setCatalogItems(
            catSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                itemType: data.itemType,
                title: data.title,
                category: data.category,
                difficulty: data.difficulty,
                summary: data.summary,
              } as CatalogCustomItem;
            }),
          );
        }

        const postQuery = query(
          collection(db, 'posts'),
          where('status', '==', 'active'),
          orderBy('createdAt', 'desc'),
          limit(20),
        );
        const postSnap = await getDocs(postQuery);
        if (active && !postSnap.empty) {
          const remotePosts: CommunityPostItem[] = postSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              authorId: data.authorId,
              authorName: data.authorName,
              group: data.group,
              title: data.title,
              body: data.body,
              likesCount: data.likesCount ?? 0,
              commentsCount: data.commentsCount ?? 0,
              status: data.status,
              createdAtLabel: 'Vừa đăng',
            };
          });
          setPosts([...remotePosts, ...SEED_COMMUNITY_POSTS]);
        }
      } catch {
        // Keep seeded data cleanly when public collections are empty or index warming
      }
    };
    void loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  // Load user-specific Firestore records after sign-in
  useEffect(() => {
    if (!authReady || !fbUser) return;
    let active = true;
    const loadUserData = async () => {
      const uid = fbUser.uid;
      try {
        const profSnap = await getDoc(doc(db, 'users', uid));
        if (active && profSnap.exists()) {
          const d = profSnap.data();
          setProfile((prev) => ({
            ...prev,
            uid,
            displayName: d.displayName || prev.displayName,
            photoURL: d.photoURL,
            age: d.age ?? prev.age,
            heightCm: d.heightCm ?? prev.heightCm,
            weightKg: d.weightKg ?? prev.weightKg,
            level: d.level || prev.level,
            goal: d.goal || prev.goal,
            xp: d.xp ?? prev.xp,
            streakDays: d.streakDays ?? prev.streakDays,
            privacyPublic: d.privacyPublic ?? true,
            favorites: Array.isArray(d.favorites) ? d.favorites : prev.favorites,
            completedSkills: Array.isArray(d.completedSkills) ? d.completedSkills : prev.completedSkills,
            completedChallenges: Array.isArray(d.completedChallenges) ? d.completedChallenges : prev.completedChallenges,
          }));
        } else if (active) {
          const newProfile = {
            uid,
            displayName: fbUser.displayName || 'Thành viên HUY CALISXX',
            photoURL: fbUser.photoURL || '',
            age: 22,
            heightCm: 173,
            weightKg: 68,
            level: 'Intermediate' as const,
            goal: 'Chinh phục Muscle Up và Front Lever',
            xp: 650,
            streakDays: 7,
            privacyPublic: true,
            favorites: ['pull-up', 'dips'],
            completedSkills: ['mu-1', 'mu-2'],
            completedChallenges: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'users', uid), newProfile);
          if (fbUser.email) {
            await setDoc(doc(db, 'users', uid, 'private', 'info'), {
              uid,
              email: fbUser.email,
              updatedAt: serverTimestamp(),
            });
          }
          setProfile((prev) => ({
            ...prev,
            uid,
            displayName: newProfile.displayName,
            photoURL: newProfile.photoURL,
          }));
        }

        // Load workout plans
        const planSnap = await getDocs(
          query(collection(db, 'workoutPlans'), where('ownerId', '==', uid), limit(10)),
        );
        if (active && !planSnap.empty) {
          const byDay = new Map<DayOfWeek, WeeklyWorkoutDay>();
          DEFAULT_WEEKLY_PLAN.forEach((d) => byDay.set(d.dayOfWeek, d));
          planSnap.docs.forEach((docSnap) => {
            const d = docSnap.data();
            if (byDay.has(d.dayOfWeek)) {
              byDay.set(d.dayOfWeek, {
                dayOfWeek: d.dayOfWeek,
                focus: d.focus,
                items: Array.isArray(d.items) ? d.items : [],
                completed: Boolean(d.completed),
              });
            }
          });
          setWeeklyPlan(Array.from(byDay.values()));
        }

        // Load progress records
        const progSnap = await getDocs(
          query(collection(db, 'progressRecords'), where('ownerId', '==', uid), limit(30)),
        );
        if (active && !progSnap.empty) {
          setProgressRecords(
            progSnap.docs.map((docSnap) => {
              const d = docSnap.data();
              return {
                id: docSnap.id,
                dateLabel: d.dateLabel,
                weightKg: d.weightKg,
                waistCm: d.waistCm,
                armCm: d.armCm,
                maxPushUp: d.maxPushUp,
                maxPullUp: d.maxPullUp,
                maxDip: d.maxDip,
                plankSec: d.plankSec,
                lSitSec: d.lSitSec,
                handstandSec: d.handstandSec,
              };
            }),
          );
        }

        // Admin reports
        if (isAdminEmail(fbUser.email, fbUser.emailVerified)) {
          const repSnap = await getDocs(query(collection(db, 'reports'), limit(30)));
          if (active && !repSnap.empty) {
            setReports(
              repSnap.docs.map((r) => ({
                id: r.id,
                reporterId: r.data().reporterId,
                postId: r.data().postId,
                reason: r.data().reason,
                status: r.data().status,
                createdAtLabel: 'Mới gửi',
              })),
            );
          }
        }
      } catch (err) {
        console.error('Error hydrating user profile:', err);
      }
    };
    void loadUserData();
    return () => {
      active = false;
    };
  }, [authReady, fbUser]);

  const handleNavigate = (
    next: AppRoute,
    payload?: { exerciseId?: string; skillId?: string; programId?: string },
  ) => {
    setRoute(next);
    setRoutePayload(payload || {});
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Đăng nhập Google thành công.');
    } catch (err) {
      console.error(err);
      notify('Không thể đăng nhập lúc này. Vui lòng thử lại.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setFbUser(null);
    notify('Đã đăng xuất tài khoản.');
  };

  const syncUserProfile = async (next: UserProfileState) => {
    if (!fbUser) return;
    try {
      await updateDoc(doc(db, 'users', fbUser.uid), {
        displayName: next.displayName.slice(0, 80),
        age: Math.min(120, Math.max(10, next.age)),
        heightCm: Math.min(250, Math.max(100, next.heightCm)),
        weightKg: Math.min(250, Math.max(25, next.weightKg)),
        level: next.level,
        goal: next.goal.slice(0, 160),
        xp: Math.min(1000000, Math.max(0, next.xp)),
        streakDays: Math.min(3650, Math.max(0, next.streakDays)),
        privacyPublic: next.privacyPublic,
        favorites: next.favorites.slice(0, 50),
        completedSkills: next.completedSkills.slice(0, 80),
        completedChallenges: next.completedChallenges.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
      if (next.privacyPublic) {
        await setDoc(doc(db, 'leaderboard', fbUser.uid), {
          uid: fbUser.uid,
          displayName: next.displayName.slice(0, 80),
          level: next.level,
          xp: next.xp,
          streakDays: next.streakDays,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${fbUser.uid}`);
    }
  };

  const handleSaveProfile = (updates: Partial<UserProfileState>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates };
      void syncUserProfile(next);
      return next;
    });
    notify('Đã lưu thay đổi hồ sơ.');
  };

  const handleToggleFavorite = (exerciseId: string) => {
    setProfile((prev) => {
      const exists = prev.favorites.includes(exerciseId);
      const favorites = exists
        ? prev.favorites.filter((f) => f !== exerciseId)
        : [...prev.favorites, exerciseId].slice(0, 50);
      const next = { ...prev, favorites };
      void syncUserProfile(next);
      return next;
    });
  };

  const handleAddToPlanner = (exercise: Exercise, day: DayOfWeek) => {
    setWeeklyPlan((prev) =>
      prev.map((d) => {
        if (d.dayOfWeek !== day) return d;
        const updated: WeeklyWorkoutDay = {
          ...d,
          items: [
            ...d.items,
            {
              id: `item-${Date.now()}`,
              exerciseId: exercise.id,
              name: exercise.name,
              sets: 3,
              reps: '8–12',
              restSec: exercise.restSec,
            },
          ].slice(0, 20),
        };
        if (fbUser) {
          void setDoc(doc(db, 'workoutPlans', `${fbUser.uid}-${day}`), {
            ownerId: fbUser.uid,
            dayOfWeek: updated.dayOfWeek,
            focus: updated.focus,
            items: updated.items,
            completed: updated.completed,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        return updated;
      }),
    );
    notify(`Đã thêm ${exercise.name} vào lịch ${day}.`);
  };

  const handleApplyProgram = (program: TrainingProgram) => {
    const dayMap: DayOfWeek[] = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    setWeeklyPlan((prev) =>
      prev.map((d, idx) => {
        const matched = program.schedule[idx];
        if (!matched) return { ...d, completed: false, focus: 'Nghỉ / Phục hồi', items: [] };
        return {
          dayOfWeek: dayMap[idx],
          focus: matched.focus,
          completed: false,
          items: matched.exercises.map((ex, i) => ({
            id: `prog-${program.id}-${idx}-${i}`,
            exerciseId: sanitizeId(ex.name),
            name: ex.name,
            sets: ex.sets,
            reps: ex.reps,
            restSec: ex.restSec,
          })),
        };
      }),
    );
    notify(`Đã áp dụng giáo án ${program.levelCode} vào lịch tập tuần.`);
  };

  const handleUpdateDay = (day: DayOfWeek, updater: (prev: WeeklyWorkoutDay) => WeeklyWorkoutDay) => {
    setWeeklyPlan((prev) =>
      prev.map((d) => {
        if (d.dayOfWeek !== day) return d;
        const next = updater(d);
        if (fbUser) {
          void setDoc(doc(db, 'workoutPlans', `${fbUser.uid}-${day}`), {
            ownerId: fbUser.uid,
            dayOfWeek: next.dayOfWeek,
            focus: next.focus.slice(0, 100),
            items: next.items.slice(0, 20),
            completed: next.completed,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        return next;
      }),
    );
  };

  const handleCompleteDay = (day: WeeklyWorkoutDay) => {
    const wasCompleted = day.completed;
    handleUpdateDay(day.dayOfWeek, (d) => ({ ...d, completed: !wasCompleted }));
    if (!wasCompleted) {
      const vol = estimateWorkoutVolume(day.items);
      const entry: WorkoutLogEntry = {
        id: `log-${Date.now()}`,
        title: day.focus,
        dayOfWeek: day.dayOfWeek,
        durationMin: vol.estimatedMinutes,
        totalSets: vol.totalSets,
        xpEarned: 120,
        createdAtLabel: 'Hôm nay',
      };
      setWorkoutLogs((prev) => [entry, ...prev]);
      setProfile((prev) => {
        const next = { ...prev, xp: prev.xp + 120, streakDays: prev.streakDays + 1 };
        void syncUserProfile(next);
        return next;
      });
      if (fbUser) {
        void setDoc(doc(db, 'workoutLogs', entry.id), {
          ownerId: fbUser.uid,
          title: entry.title.slice(0, 120),
          dayOfWeek: entry.dayOfWeek,
          durationMin: entry.durationMin,
          totalSets: entry.totalSets,
          xpEarned: entry.xpEarned,
          createdAt: serverTimestamp(),
        });
      }
      notify(`Hoàn thành ${day.dayOfWeek}! +120 XP`);
    }
  };

  const handleToggleSkillStep = (stepId: string) => {
    setProfile((prev) => {
      const done = prev.completedSkills.includes(stepId);
      const completedSkills = done
        ? prev.completedSkills.filter((s) => s !== stepId)
        : [...prev.completedSkills, stepId].slice(0, 80);
      const xp = done ? Math.max(0, prev.xp - 50) : prev.xp + 50;
      const next = { ...prev, completedSkills, xp };
      void syncUserProfile(next);
      return next;
    });
  };

  const handleAddProgressRecord = (entry: Omit<ProgressEntry, 'id'>) => {
    const newRec: ProgressEntry = { ...entry, id: `pr-${Date.now()}` };
    setProgressRecords((prev) => [...prev, newRec]);
    if (fbUser) {
      void setDoc(doc(db, 'progressRecords', newRec.id), {
        ownerId: fbUser.uid,
        dateLabel: newRec.dateLabel.slice(0, 24),
        weightKg: newRec.weightKg,
        waistCm: newRec.waistCm ?? 0,
        armCm: newRec.armCm ?? 0,
        maxPushUp: newRec.maxPushUp,
        maxPullUp: newRec.maxPullUp,
        maxDip: newRec.maxDip,
        plankSec: newRec.plankSec,
        lSitSec: newRec.lSitSec,
        handstandSec: newRec.handstandSec,
        createdAt: serverTimestamp(),
      });
    }
    notify('Đã lưu cột mốc tiến độ mới.');
  };

  const handleUpdateIntake = (nextWater: number, nextCalories: number) => {
    setWaterMl(nextWater);
    setCaloriesConsumed(nextCalories);
    if (fbUser) {
      const dateKey = getTodayKey();
      void setDoc(doc(db, 'nutritionLogs', `${fbUser.uid}-${dateKey}`), {
        ownerId: fbUser.uid,
        dateKey,
        waterMl: nextWater,
        calories: nextCalories,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleCreatePost = (group: CommunityPostItem['group'], title: string, body: string) => {
    const id = `post-${Date.now()}`;
    const newPost: CommunityPostItem = {
      id,
      authorId: fbUser?.uid || 'guest',
      authorName: profile.displayName,
      group,
      title,
      body,
      likesCount: 0,
      commentsCount: 0,
      status: 'active',
      createdAtLabel: 'Vừa xong',
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    if (fbUser) {
      void setDoc(doc(db, 'posts', id), {
        authorId: fbUser.uid,
        authorName: profile.displayName.slice(0, 80),
        group,
        title: title.slice(0, 120),
        body: body.slice(0, 1500),
        likesCount: 0,
        commentsCount: 0,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleLikePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, likesCount: p.likesCount + 1 } : p)),
    );
    if (fbUser && !postId.startsWith('post-seed-')) {
      const target = posts.find((p) => p.id === postId);
      if (target) {
        void updateDoc(doc(db, 'posts', postId), {
          likesCount: target.likesCount + 1,
          updatedAt: serverTimestamp(),
        });
      }
    }
  };

  const handleAddComment = (postId: string, text: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const comments = [
          ...(p.comments || []),
          { id: `c-${Date.now()}`, authorName: profile.displayName, text, createdAtLabel: 'Vừa xong' },
        ];
        return { ...p, comments, commentsCount: comments.length };
      }),
    );
  };

  const handleReportPost = (postId: string, reason: string) => {
    const id = `rep-${Date.now()}`;
    setReports((prev) => [
      { id, reporterId: fbUser?.uid || 'guest', postId, reason, status: 'open', createdAtLabel: 'Vừa gửi' },
      ...prev,
    ]);
    if (fbUser) {
      void setDoc(doc(db, 'reports', id), {
        reporterId: fbUser.uid,
        postId,
        reason: reason.slice(0, 300),
        status: 'open',
        createdAt: serverTimestamp(),
      });
    }
    notify('Đã gửi báo cáo tới quản trị viên.');
  };

  const handleToggleChallenge = (challengeId: string, xpReward: number) => {
    setProfile((prev) => {
      const done = prev.completedChallenges.includes(challengeId);
      const completedChallenges = done
        ? prev.completedChallenges.filter((c) => c !== challengeId)
        : [...prev.completedChallenges, challengeId].slice(0, 40);
      const xp = done ? Math.max(0, prev.xp - xpReward) : prev.xp + xpReward;
      const next = { ...prev, completedChallenges, xp };
      void syncUserProfile(next);
      return next;
    });
  };

  const handleAddCatalogItem = (item: Omit<CatalogCustomItem, 'id'>) => {
    const id = `cat-${Date.now()}`;
    setCatalogItems((prev) => [{ ...item, id }, ...prev]);
    if (fbUser && isAdmin) {
      void setDoc(doc(db, 'catalogItems', id), {
        ...item,
        createdBy: fbUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    notify('Đã xuất bản mục mới.');
  };

  const handleDeleteCatalogItem = (id: string) => {
    setCatalogItems((prev) => prev.filter((i) => i.id !== id));
    if (fbUser && isAdmin) {
      void deleteDoc(doc(db, 'catalogItems', id));
    }
  };

  const handleRemovePost = (postId: string) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, status: 'removed' } : p)));
    if (fbUser && isAdmin && !postId.startsWith('post-seed-')) {
      void updateDoc(doc(db, 'posts', postId), { status: 'removed', updatedAt: serverTimestamp() });
    }
  };

  const handleResolveReport = (reportId: string, status: 'resolved' | 'dismissed') => {
    setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
    if (fbUser && isAdmin) {
      void updateDoc(doc(db, 'reports', reportId), { status });
    }
  };

  const weeklyGoalPct = useMemo(() => {
    const activeDays = weeklyPlan.filter((d) => d.items.length > 0);
    const doneDays = activeDays.filter((d) => d.completed).length;
    return calculateCompletionRate(doneDays, Math.max(1, activeDays.length));
  }, [weeklyPlan]);

  const dynamicLeaderboard = useMemo(() => {
    const mine: LeaderboardMember = {
      uid: profile.uid,
      displayName: profile.displayName,
      level: profile.level,
      xp: profile.xp,
      streakDays: profile.streakDays,
    };
    const merged = [mine, ...leaderboard.filter((m) => m.uid !== profile.uid)];
    return merged.sort((a, b) => b.xp - a.xp).slice(0, 8);
  }, [leaderboard, profile]);

  const latestProgress = progressRecords[progressRecords.length - 1];

  return (
    <AppErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F4F7F5] text-[#101815] dark:bg-[#101815] dark:text-white transition-colors">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-40 h-16 bg-[#F4F7F5]/95 dark:bg-[#101815]/95 border-b border-[#101815]/10 dark:border-white/10">
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="font-display text-2xl font-extrabold tracking-tight text-[#101815] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              HUY CALISXX
            </button>

            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium" aria-label="Điều hướng chính">
              {HEADER_NAV.map((item) => {
                const active = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNavigate(item.route)}
                    className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#1E5631] dark:text-[#B6F36B] border-b-2 border-[#1E5631] dark:border-[#B6F36B]'
                        : 'text-[#4E6055] dark:text-[#A6B3AA] hover:text-[#101815] dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCoachOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B6F36B] text-[#101815] text-xs font-bold hover:bg-[#a5e658] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                AI Coach
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                aria-label="Mở menu điều hướng"
                className="lg:hidden p-2 rounded-lg text-[#101815] dark:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </header>

        {/* Secondary workspace sub-nav bar (Desktop) giving 1-click access to all 12 modules */}
        <div className="hidden lg:block border-b border-[#101815]/8 dark:border-white/8 bg-white/60 dark:bg-[#141D19]">
          <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 overflow-x-auto text-xs font-medium">
              {ALL_MODULES.map((mod) => (
                <button
                  key={mod.route}
                  type="button"
                  onClick={() => handleNavigate(mod.route)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                    route === mod.route
                      ? 'text-[#1E5631] dark:text-[#B6F36B] font-semibold'
                      : 'text-[#4E6055] dark:text-[#A6B3AA] hover:text-[#101815] dark:hover:text-white'
                  }`}
                >
                  {mod.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                className="p-1.5 rounded-lg text-[#4E6055] dark:text-[#A6B3AA] hover:text-[#101815] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => (fbUser ? handleNavigate('profile') : void handleSignIn())}
                className="font-semibold text-[#101815] dark:text-white hover:text-[#1E5631] dark:hover:text-[#B6F36B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {fbUser ? profile.displayName : 'Đăng nhập'}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-16 z-30 bg-[#F4F7F5] dark:bg-[#101815] overflow-y-auto p-5 space-y-6">
            <div className="grid grid-cols-2 gap-2.5">
              {ALL_MODULES.map((mod) => (
                <button
                  key={mod.route}
                  type="button"
                  onClick={() => handleNavigate(mod.route)}
                  className={`text-left px-4 py-3 rounded-xl text-sm font-semibold border cursor-pointer ${
                    route === mod.route
                      ? 'bg-[#20392C] text-[#B6F36B] border-[#B6F36B]'
                      : 'bg-white dark:bg-[#1B2621] border-[#101815]/10 dark:border-white/10'
                  }`}
                >
                  {mod.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-[#101815]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {darkMode ? 'Giao diện sáng' : 'Giao diện tối'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (fbUser) handleNavigate('profile');
                  else void handleSignIn();
                }}
                className="px-4 py-2 rounded-lg bg-[#B6F36B] text-[#101815] text-xs font-bold cursor-pointer"
              >
                {fbUser ? 'Hồ sơ' : 'Đăng nhập Google'}
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8">
          {route === 'home' && (
            <HomePage
              onNavigate={handleNavigate}
              streakDays={profile.streakDays}
              weeklyGoalPct={weeklyGoalPct}
              memberCount={1280}
              customExercisesCount={catalogItems.filter((i) => i.itemType === 'exercise').length}
            />
          )}
          {route === 'knowledge' && (
            <KnowledgePage
              customArticles={catalogItems.filter((i) => i.itemType === 'article')}
            />
          )}
          {route === 'exercises' && (
            <ExerciseLibraryPage
              initialExerciseId={routePayload.exerciseId}
              favorites={profile.favorites}
              onToggleFavorite={handleToggleFavorite}
              onAddToPlanner={handleAddToPlanner}
              customExercises={catalogItems.filter((i) => i.itemType === 'exercise')}
            />
          )}
          {route === 'programs' && (
            <ProgramsPage
              initialProgramId={routePayload.programId}
              onApplyProgram={handleApplyProgram}
            />
          )}
          {route === 'skills' && (
            <SkillsPage
              initialSkillId={routePayload.skillId}
              completedSkillSteps={profile.completedSkills}
              onToggleSkillStep={handleToggleSkillStep}
            />
          )}
          {route === 'planner' && (
            <PlannerPage
              weeklyPlan={weeklyPlan}
              workoutLogs={workoutLogs}
              onUpdateDay={handleUpdateDay}
              onCompleteDay={handleCompleteDay}
            />
          )}
          {route === 'progress' && (
            <ProgressPage
              records={progressRecords}
              onAddRecord={handleAddProgressRecord}
              workoutLogs={workoutLogs}
            />
          )}
          {route === 'nutrition' && (
            <NutritionPage
              defaultWeightKg={profile.weightKg}
              defaultHeightCm={profile.heightCm}
              defaultAge={profile.age}
              waterMl={waterMl}
              caloriesConsumed={caloriesConsumed}
              onUpdateIntake={handleUpdateIntake}
            />
          )}
          {route === 'community' && (
            <CommunityPage
              posts={posts}
              onCreatePost={handleCreatePost}
              onLikePost={handleLikePost}
              onAddComment={handleAddComment}
              onReportPost={handleReportPost}
            />
          )}
          {route === 'challenges' && (
            <ChallengesPage
              profile={profile}
              leaderboard={dynamicLeaderboard}
              workoutLogsCount={workoutLogs.length}
              maxPullUp={latestProgress?.maxPullUp ?? 0}
              onToggleChallenge={handleToggleChallenge}
              customChallenges={catalogItems.filter((i) => i.itemType === 'challenge')}
            />
          )}
          {route === 'profile' && (
            <ProfilePage
              profile={profile}
              isSignedIn={Boolean(fbUser)}
              isAdmin={isAdmin}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
              onSaveProfile={handleSaveProfile}
              onResetLocalData={() => {
                localStorage.removeItem(STORAGE_KEY);
                setProfile(DEFAULT_PROFILE);
                setWeeklyPlan(DEFAULT_WEEKLY_PLAN);
                setProgressRecords(INITIAL_PROGRESS_SEED);
                setWaterMl(0);
                setCaloriesConsumed(0);
                notify('Đã đặt lại dữ liệu cục bộ.');
              }}
            />
          )}
          {route === 'admin' && (
            <AdminPage
              isAdmin={isAdmin}
              isSignedIn={Boolean(fbUser)}
              onSignIn={() => void handleSignIn()}
              catalogItems={catalogItems}
              onAddCatalogItem={handleAddCatalogItem}
              onDeleteCatalogItem={handleDeleteCatalogItem}
              posts={posts}
              reports={reports}
              onRemovePost={handleRemovePost}
              onResolveReport={handleResolveReport}
            />
          )}
          {route === 'support' && <SupportPage />}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-[#101815]/10 dark:border-white/10 py-10 mt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#4E6055] dark:text-[#A6B3AA]">
            <div>
              <p className="font-display text-xl font-bold text-[#101815] dark:text-white">HUY CALISXX</p>
              <p className="mt-0.5">Master Your Body – Master Your Strength. © 2026</p>
            </div>
            <div className="flex flex-wrap gap-5">
              {(['knowledge', 'exercises', 'programs', 'nutrition', 'community', 'support'] as AppRoute[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleNavigate(r)}
                  className="hover:text-[#101815] dark:hover:text-white cursor-pointer"
                >
                  {ALL_MODULES.find((m) => m.route === r)?.label}
                </button>
              ))}
            </div>
          </div>
        </footer>

        {/* Subtle toast notification */}
        {toast && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#20392C] text-white border border-[#B6F36B]/50 text-xs font-medium shadow-lg"
          >
            {toast}
          </div>
        )}

        {/* AI Calisthenics Coach Drawer */}
        <AiCoachPanel
          open={coachOpen}
          onClose={() => setCoachOpen(false)}
          profile={profile}
          latestProgress={latestProgress}
        />
      </div>
    </AppErrorBoundary>
  );
}
