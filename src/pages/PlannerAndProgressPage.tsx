import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  Circle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { DayOfWeek, ProgressEntry, WeeklyWorkoutDay, WorkoutLogEntry } from '../data/types';
import {
  estimateWorkoutVolume,
  formatTimerSeconds,
} from '../utils/calisthenicsMath';

interface PlannerPageProps {
  weeklyPlan: WeeklyWorkoutDay[];
  workoutLogs: WorkoutLogEntry[];
  onUpdateDay: (day: DayOfWeek, updater: (prev: WeeklyWorkoutDay) => WeeklyWorkoutDay) => void;
  onCompleteDay: (day: WeeklyWorkoutDay) => void;
}

const DAY_LABELS: Record<DayOfWeek, string> = {
  T2: 'Thứ 2',
  T3: 'Thứ 3',
  T4: 'Thứ 4',
  T5: 'Thứ 5',
  T6: 'Thứ 6',
  T7: 'Thứ 7',
  CN: 'Chủ nhật',
};

function playSoftBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 660;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Ignore audio errors on muted browsers
  }
}

export function PlannerPage({
  weeklyPlan,
  workoutLogs,
  onUpdateDay,
  onCompleteDay,
}: PlannerPageProps) {
  const [activeDay, setActiveDay] = useState<DayOfWeek>('T2');
  const [newExerciseId, setNewExerciseId] = useState<string>(EXERCISES[0].id);

  // Smart Rest Timer / Hold Stopwatch
  const [timerMode, setTimerMode] = useState<'rest' | 'hold'>('rest');
  const [restPreset, setRestPreset] = useState(90);
  const [seconds, setSeconds] = useState(90);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (timerMode === 'rest') {
          if (prev <= 1) {
            setRunning(false);
            playSoftBeep();
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, timerMode]);

  const currentDay = weeklyPlan.find((d) => d.dayOfWeek === activeDay) || weeklyPlan[0];
  const volume = estimateWorkoutVolume(currentDay.items);

  const handleAddItem = () => {
    const ex = EXERCISES.find((e) => e.id === newExerciseId);
    if (!ex) return;
    onUpdateDay(activeDay, (prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}`,
          exerciseId: ex.id,
          name: ex.name,
          sets: 3,
          reps: '8–12',
          restSec: ex.restSec,
        },
      ],
    }));
  };

  const switchMode = (mode: 'rest' | 'hold') => {
    setRunning(false);
    setTimerMode(mode);
    setSeconds(mode === 'rest' ? restPreset : 0);
  };

  const startRest = (sec: number) => {
    setTimerMode('rest');
    setRestPreset(sec);
    setSeconds(sec);
    setRunning(true);
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Workout Planner</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Lịch tập luyện cá nhân & đồng hồ thông minh
        </h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] max-w-2xl">
          Tùy chỉnh bài tập theo từng ngày trong tuần, điều chỉnh hiệp/lần lặp, nghỉ giữa hiệp bằng đồng hồ đếm ngược và đánh dấu hoàn thành để lưu nhật ký.
        </p>
      </div>

      {/* Weekday tabs */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {weeklyPlan.map((day) => {
          const active = day.dayOfWeek === activeDay;
          return (
            <button
              key={day.dayOfWeek}
              type="button"
              onClick={() => setActiveDay(day.dayOfWeek)}
              className={`rounded-xl p-3 text-center border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#20392C] text-white border-[#B6F36B]'
                  : 'bg-white dark:bg-[#1B2621] border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B]/60'
              }`}
            >
              <p className="font-display text-lg font-bold">{day.dayOfWeek}</p>
              <p className={`text-[11px] truncate ${active ? 'text-[#B6F36B]' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                {day.completed ? 'Hoàn tất' : `${day.items.length} bài`}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Day editor */}
        <div className="lg:col-span-8 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#101815]/10 dark:border-white/10 pb-5">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[#2E6B12] dark:text-[#B6F36B] font-medium">
                {DAY_LABELS[currentDay.dayOfWeek]} · {volume.totalSets} hiệp · ước tính {volume.estimatedMinutes} phút
              </p>
              <input
                type="text"
                value={currentDay.focus}
                onChange={(e) =>
                  onUpdateDay(currentDay.dayOfWeek, (prev) => ({
                    ...prev,
                    focus: e.target.value,
                  }))
                }
                aria-label="Chỉnh sửa nội dung buổi tập"
                className="font-display text-2xl sm:text-3xl font-bold bg-transparent border-b border-transparent focus:border-[#B6F36B] focus:outline-none w-full mt-1"
              />
            </div>

            <button
              type="button"
              onClick={() => onCompleteDay(currentDay)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentDay.completed
                  ? 'bg-[#20392C] text-[#B6F36B] border border-[#B6F36B]'
                  : 'bg-[#B6F36B] text-[#101815] hover:bg-[#a5e658]'
              }`}
            >
              {currentDay.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              {currentDay.completed ? 'Đã hoàn thành (+120 XP)' : 'Đánh dấu hoàn thành'}
            </button>
          </div>

          {currentDay.items.length === 0 ? (
            <div className="rounded-xl p-8 text-center bg-[#F4F7F5] dark:bg-[#101815] border border-dashed border-[#101815]/15 dark:border-white/15">
              <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA]">
                Chưa có bài tập cho {DAY_LABELS[currentDay.dayOfWeek]}. Đây có thể là ngày nghỉ phục hồi / mobility hoặc thêm bài mới bên dưới.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {currentDay.items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl p-4 bg-[#F8FAF8] dark:bg-[#141D19] border border-[#101815]/8 dark:border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{item.name}</p>
                    <button
                      type="button"
                      onClick={() => startRest(item.restSec)}
                      className="inline-flex items-center gap-1 text-[11px] text-[#1E5631] dark:text-[#B6F36B] hover:underline mt-0.5 cursor-pointer"
                    >
                      <Timer className="w-3 h-3" />
                      Bắt đầu nghỉ {item.restSec}s
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1 text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                      Hiệp
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={item.sets}
                        onChange={(e) =>
                          onUpdateDay(currentDay.dayOfWeek, (prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === item.id ? { ...it, sets: Math.max(1, Math.min(12, Number(e.target.value) || 1)) } : it,
                            ),
                          }))
                        }
                        className="w-14 px-2 py-1 rounded bg-white dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-xs text-[#101815] dark:text-white tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-1 text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                      Lần
                      <input
                        type="text"
                        value={item.reps}
                        onChange={(e) =>
                          onUpdateDay(currentDay.dayOfWeek, (prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === item.id ? { ...it, reps: e.target.value.slice(0, 20) } : it,
                            ),
                          }))
                        }
                        className="w-20 px-2 py-1 rounded bg-white dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-xs text-[#101815] dark:text-white"
                      />
                    </label>
                    <label className="flex items-center gap-1 text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                      Nghỉ
                      <input
                        type="number"
                        min={15}
                        max={300}
                        step={15}
                        value={item.restSec}
                        onChange={(e) =>
                          onUpdateDay(currentDay.dayOfWeek, (prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === item.id ? { ...it, restSec: Math.max(15, Math.min(300, Number(e.target.value) || 60)) } : it,
                            ),
                          }))
                        }
                        className="w-16 px-2 py-1 rounded bg-white dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-xs text-[#101815] dark:text-white tabular-nums"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateDay(currentDay.dayOfWeek, (prev) => ({
                          ...prev,
                          items: prev.items.filter((it) => it.id !== item.id),
                        }))
                      }
                      aria-label={`Xóa bài ${item.name}`}
                      className="p-1.5 rounded text-[#4E6055] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add exercise row */}
          <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-[#101815]/10 dark:border-white/10">
            <select
              value={newExerciseId}
              onChange={(e) => setNewExerciseId(e.target.value)}
              aria-label="Chọn bài tập để thêm"
              className="flex-1 px-3 py-2.5 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
            >
              {EXERCISES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.muscleGroup} · {ex.name} ({ex.vietnameseName})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Thêm bài tập
            </button>
          </div>
        </div>

        {/* Right: Smart Workout Timer + History */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl p-6 bg-[#141D19] text-white border border-white/10 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Smart Workout Timer</h2>
              <div className="flex gap-1 p-1 rounded-lg bg-black/40 text-xs">
                <button
                  type="button"
                  onClick={() => switchMode('rest')}
                  className={`px-2.5 py-1 rounded cursor-pointer ${timerMode === 'rest' ? 'bg-[#B6F36B] text-[#101815] font-semibold' : 'text-[#A6B3AA]'}`}
                >
                  Nghỉ hiệp
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('hold')}
                  className={`px-2.5 py-1 rounded cursor-pointer ${timerMode === 'hold' ? 'bg-[#B6F36B] text-[#101815] font-semibold' : 'text-[#A6B3AA]'}`}
                >
                  Giữ tĩnh
                </button>
              </div>
            </div>

            <div className="text-center py-4">
              <p
                className="font-mono text-6xl font-semibold tracking-tight tabular-nums text-[#B6F36B]"
                data-testid="workout-timer-display"
              >
                {formatTimerSeconds(seconds)}
              </p>
              <p className="text-xs text-[#A6B3AA] mt-2">
                {timerMode === 'rest' ? 'Đồng hồ đếm ngược thời gian nghỉ' : 'Bấm giờ giữ tư thế (Plank / Handstand / L-Sit)'}
              </p>
            </div>

            {timerMode === 'rest' && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {[30, 60, 90, 120, 180].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      setRunning(false);
                      setRestPreset(sec);
                      setSeconds(sec);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-mono tabular-nums border cursor-pointer ${
                      restPreset === sec ? 'border-[#B6F36B] text-[#B6F36B]' : 'border-white/15 text-[#A6B3AA]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Tạm dừng' : 'Bắt đầu'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSeconds(timerMode === 'rest' ? restPreset : 0);
                }}
                aria-label="Đặt lại đồng hồ"
                className="px-3.5 py-2.5 rounded-lg border border-white/15 text-[#A6B3AA] hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h3 className="font-display text-xl font-bold">Lịch sử buổi tập gần đây</h3>
            {workoutLogs.length === 0 ? (
              <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                Chưa có buổi tập nào được lưu. Hoàn thành ngày tập đầu tiên để nhận XP.
              </p>
            ) : (
              <div className="divide-y divide-[#101815]/8 dark:divide-white/8 text-xs">
                {workoutLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{log.title}</p>
                      <p className="text-[#4E6055] dark:text-[#A6B3AA]">
                        {log.createdAtLabel} · {log.totalSets} hiệp · {log.durationMin}p
                      </p>
                    </div>
                    <span className="font-mono text-[#1E5631] dark:text-[#B6F36B] font-semibold tabular-nums shrink-0">
                      +{log.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProgressPageProps {
  records: ProgressEntry[];
  onAddRecord: (entry: Omit<ProgressEntry, 'id'>) => void;
  workoutLogs: WorkoutLogEntry[];
}

export function ProgressPage({ records, onAddRecord, workoutLogs }: ProgressPageProps) {
  const latest = records[records.length - 1];
  const [dateLabel, setDateLabel] = useState(`Tuần ${records.length * 2 + 1}`);
  const [weightKg, setWeightKg] = useState(String(latest?.weightKg ?? 68));
  const [waistCm, setWaistCm] = useState(String(latest?.waistCm ?? 78));
  const [armCm, setArmCm] = useState(String(latest?.armCm ?? 34));
  const [maxPushUp, setMaxPushUp] = useState(String(latest?.maxPushUp ?? 25));
  const [maxPullUp, setMaxPullUp] = useState(String(latest?.maxPullUp ?? 8));
  const [maxDip, setMaxDip] = useState(String(latest?.maxDip ?? 12));
  const [plankSec, setPlankSec] = useState(String(latest?.plankSec ?? 90));
  const [lSitSec, setLSitSec] = useState(String(latest?.lSitSec ?? 15));
  const [handstandSec, setHandstandSec] = useState(String(latest?.handstandSec ?? 25));
  const [beforeUrl, setBeforeUrl] = useState<string | null>(null);
  const [afterUrl, setAfterUrl] = useState<string | null>(null);
  const beforeInputRef = useRef<HTMLInputElement>(null);
  const afterInputRef = useRef<HTMLInputElement>(null);

  const weeklySessionData = useMemo(() => {
    const groups = new Map<string, number>();
    workoutLogs.forEach((l) => {
      const k = l.dayOfWeek || 'Khác';
      groups.set(k, (groups.get(k) || 0) + l.durationMin);
    });
    if (groups.size === 0) {
      return [
        { label: 'T2', phut: 52 },
        { label: 'T3', phut: 48 },
        { label: 'T4', phut: 40 },
        { label: 'T6', phut: 55 },
        { label: 'T7', phut: 65 },
      ];
    }
    return Array.from(groups.entries()).map(([label, phut]) => ({ label, phut }));
  }, [workoutLogs]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAddRecord({
      dateLabel: dateLabel.trim() || `Mốc ${records.length + 1}`,
      weightKg: Number(weightKg) || 68,
      waistCm: Number(waistCm) || 0,
      armCm: Number(armCm) || 0,
      maxPushUp: Number(maxPushUp) || 0,
      maxPullUp: Number(maxPullUp) || 0,
      maxDip: Number(maxDip) || 0,
      plankSec: Number(plankSec) || 0,
      lSitSec: Number(lSitSec) || 0,
      handstandSec: Number(handstandSec) || 0,
    });
    setDateLabel(`Tuần ${(records.length + 1) * 2 + 1}`);
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Progress Tracking</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Theo dõi chỉ số cơ thể & biểu đồ sức mạnh
        </h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] max-w-2xl">
          Ghi nhận số lần Pull Up, Push Up, Dips, thời gian giữ Plank / L-Sit / Handstand và cân nặng qua từng tuần.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Cân nặng', value: `${latest?.weightKg ?? 0} kg` },
          { label: 'Max Pull Up', value: `${latest?.maxPullUp ?? 0} cái` },
          { label: 'Max Push Up', value: `${latest?.maxPushUp ?? 0} cái` },
          { label: 'Max Dips', value: `${latest?.maxDip ?? 0} cái` },
          { label: 'Plank Hold', value: `${latest?.plankSec ?? 0}s` },
          { label: 'Handstand', value: `${latest?.handstandSec ?? 0}s` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl p-4 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10"
          >
            <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">{kpi.label}</p>
            <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1 text-[#1E5631] dark:text-[#B6F36B]">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10">
          <h2 className="font-display text-2xl font-bold mb-4">Biểu đồ Pull Up & Push Up tối đa</h2>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={records}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(166,179,170,0.18)" />
                <XAxis dataKey="dateLabel" stroke="#A6B3AA" fontSize={12} />
                <YAxis stroke="#A6B3AA" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141D19',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Line type="monotone" dataKey="maxPushUp" name="Push Up" stroke="#B6F36B" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="maxPullUp" name="Pull Up" stroke="#42C6A6" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10">
          <h2 className="font-display text-2xl font-bold mb-4">Biểu đồ cân nặng (kg)</h2>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={records}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(166,179,170,0.18)" />
                <XAxis dataKey="dateLabel" stroke="#A6B3AA" fontSize={12} />
                <YAxis stroke="#A6B3AA" fontSize={12} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141D19',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Area type="monotone" dataKey="weightKg" name="Cân nặng (kg)" stroke="#B6F36B" fill="rgba(182,243,107,0.2)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Add Progress Record + Session Duration */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold">Ghi nhận cột mốc tiến độ mới</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              { label: 'Mốc thời gian', val: dateLabel, set: setDateLabel, type: 'text' },
              { label: 'Cân nặng (kg)', val: weightKg, set: setWeightKg, type: 'number' },
              { label: 'Vòng eo (cm)', val: waistCm, set: setWaistCm, type: 'number' },
              { label: 'Vòng tay (cm)', val: armCm, set: setArmCm, type: 'number' },
              { label: 'Max Push Up', val: maxPushUp, set: setMaxPushUp, type: 'number' },
              { label: 'Max Pull Up', val: maxPullUp, set: setMaxPullUp, type: 'number' },
              { label: 'Max Dips', val: maxDip, set: setMaxDip, type: 'number' },
              { label: 'Plank (giây)', val: plankSec, set: setPlankSec, type: 'number' },
              { label: 'L-Sit (giây)', val: lSitSec, set: setLSitSec, type: 'number' },
              { label: 'Handstand (giây)', val: handstandSec, set: setHandstandSec, type: 'number' },
            ].map((field) => (
              <label key={field.label} className="space-y-1 block">
                <span className="text-[#4E6055] dark:text-[#A6B3AA]">{field.label}</span>
                <input
                  type={field.type}
                  step="any"
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-sm tabular-nums"
                />
              </label>
            ))}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
          >
            Lưu bản ghi tiến độ
          </button>
        </form>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10">
            <h2 className="font-display text-2xl font-bold mb-3">Thời lượng tập theo ngày (phút)</h2>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklySessionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(166,179,170,0.18)" />
                  <XAxis dataKey="label" stroke="#A6B3AA" fontSize={12} />
                  <YAxis stroke="#A6B3AA" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#141D19',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="phut" name="Phút tập" fill="#B6F36B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Local Before / After comparison preview */}
          <div className="rounded-2xl p-5 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h3 className="font-display text-xl font-bold">So sánh ảnh Trước / Sau (xem riêng tư trên máy)</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => beforeInputRef.current?.click()}
                className="aspect-[3/4] rounded-lg border border-dashed border-[#101815]/20 dark:border-white/20 overflow-hidden flex items-center justify-center text-xs text-[#4E6055] dark:text-[#A6B3AA] hover:border-[#B6F36B] cursor-pointer"
              >
                {beforeUrl ? (
                  <img src={beforeUrl} alt="Ảnh trước" className="w-full h-full object-cover" />
                ) : (
                  'Chọn ảnh Trước'
                )}
              </button>
              <button
                type="button"
                onClick={() => afterInputRef.current?.click()}
                className="aspect-[3/4] rounded-lg border border-dashed border-[#101815]/20 dark:border-white/20 overflow-hidden flex items-center justify-center text-xs text-[#4E6055] dark:text-[#A6B3AA] hover:border-[#B6F36B] cursor-pointer"
              >
                {afterUrl ? (
                  <img src={afterUrl} alt="Ảnh sau" className="w-full h-full object-cover" />
                ) : (
                  'Chọn ảnh Sau'
                )}
              </button>
            </div>
            <input
              ref={beforeInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setBeforeUrl(URL.createObjectURL(file));
              }}
            />
            <input
              ref={afterInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setAfterUrl(URL.createObjectURL(file));
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
