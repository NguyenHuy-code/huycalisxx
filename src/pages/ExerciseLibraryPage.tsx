import { useMemo, useState } from 'react';
import { Bookmark, Check, Plus, Search } from 'lucide-react';
import { ANATOMY_LABELS, EXERCISES } from '../data/exercises';
import {
  CatalogCustomItem,
  DayOfWeek,
  DifficultyLevel,
  EquipmentType,
  Exercise,
  MuscleGroupKey,
  TrainingGoal,
} from '../data/types';
import { AnatomyViewer3D } from '../components/AnatomyViewer3D';

interface ExerciseLibraryPageProps {
  initialExerciseId?: string;
  favorites: string[];
  onToggleFavorite: (exerciseId: string) => void;
  onAddToPlanner: (exercise: Exercise, day: DayOfWeek) => void;
  customExercises: CatalogCustomItem[];
}

const MUSCLE_GROUPS: Array<'Tất cả' | MuscleGroupKey> = [
  'Tất cả',
  'Ngực',
  'Lưng',
  'Vai',
  'Tay',
  'Bụng',
  'Chân',
];
const DIFFICULTIES: Array<'Tất cả' | DifficultyLevel> = ['Tất cả', 'Cơ bản', 'Trung bình', 'Nâng cao', 'Chuyên sâu'];
const EQUIPMENTS: Array<'Tất cả' | EquipmentType> = ['Tất cả', 'Không dụng cụ', 'Xà đơn', 'Xà kép', 'Parallettes', 'Ghế / Bục'];
const GOALS: Array<'Tất cả' | TrainingGoal> = ['Tất cả', 'Sức mạnh', 'Tăng cơ', 'Kỹ năng', 'Sức bền'];
const DAYS: DayOfWeek[] = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function ExerciseLibraryPage({
  initialExerciseId,
  favorites,
  onToggleFavorite,
  onAddToPlanner,
  customExercises,
}: ExerciseLibraryPageProps) {
  const [group, setGroup] = useState<'Tất cả' | MuscleGroupKey>('Tất cả');
  const [difficulty, setDifficulty] = useState<'Tất cả' | DifficultyLevel>('Tất cả');
  const [equipment, setEquipment] = useState<'Tất cả' | EquipmentType>('Tất cả');
  const [goal, setGoal] = useState<'Tất cả' | TrainingGoal>('Tất cả');
  const [maxDuration, setMaxDuration] = useState<number>(30);
  const [queryText, setQueryText] = useState('');
  const [selectedId, setSelectedId] = useState<string>(initialExerciseId || 'pull-up');
  const [targetDay, setTargetDay] = useState<DayOfWeek>('T2');
  const [justAdded, setJustAdded] = useState(false);

  const allExercises = useMemo<Exercise[]>(() => {
    const extras: Exercise[] = customExercises.map((item) => ({
      id: `custom-${item.id}`,
      name: item.title,
      vietnameseName: item.category,
      muscleGroup: (['Ngực', 'Lưng', 'Vai', 'Tay', 'Bụng', 'Chân'].includes(item.category)
        ? item.category
        : 'Lưng') as MuscleGroupKey,
      primaryMuscles: ['lats', 'abs'],
      secondaryMuscles: ['delts', 'forearms'],
      primaryLabel: item.category,
      secondaryLabel: 'Core, Stabilizers',
      equipment: 'Không dụng cụ',
      difficulty: (['Cơ bản', 'Trung bình', 'Nâng cao', 'Chuyên sâu'].includes(item.difficulty || '')
        ? item.difficulty
        : 'Trung bình') as DifficultyLevel,
      goal: 'Sức mạnh',
      durationMin: 12,
      setsReps: '3 hiệp × 8–12 lần',
      restSec: 75,
      steps: [item.summary],
      safetyNote: 'Giữ kỹ thuật kiểm soát xuyên suốt biên độ chuyển động.',
      animationType: 'pull_up',
    }));
    return [...EXERCISES, ...extras];
  }, [customExercises]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return allExercises.filter((ex) => {
      if (group !== 'Tất cả' && ex.muscleGroup !== group) return false;
      if (difficulty !== 'Tất cả' && ex.difficulty !== difficulty) return false;
      if (equipment !== 'Tất cả' && ex.equipment !== equipment) return false;
      if (goal !== 'Tất cả' && ex.goal !== goal) return false;
      if (ex.durationMin > maxDuration) return false;
      if (q && !ex.name.toLowerCase().includes(q) && !ex.vietnameseName.toLowerCase().includes(q) && !ex.primaryLabel.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allExercises, group, difficulty, equipment, goal, maxDuration, queryText]);

  const selected = useMemo(() => {
    return (
      allExercises.find((e) => e.id === selectedId) ||
      filtered[0] ||
      allExercises[0]
    );
  }, [allExercises, selectedId, filtered]);

  const isFav = favorites.includes(selected.id);

  const handleAdd = () => {
    onAddToPlanner(selected, targetDay);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">
          Thư viện bài tập · Tương tác 3D cơ bắp
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          {allExercises.length} bài tập Calisthenics chuẩn giải phẫu
        </h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] max-w-2xl">
          Chọn từng bài tập để xoay mô hình 3D, quan sát nhóm cơ chính/phụ hoạt động và thêm trực tiếp vào lịch tập cá nhân.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl p-4 sm:p-5 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {MUSCLE_GROUPS.map((mg) => (
            <button
              key={mg}
              type="button"
              onClick={() => setGroup(mg)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                group === mg
                  ? 'bg-[#B6F36B] text-[#101815]'
                  : 'bg-[#EEF2EF] dark:bg-[#101815] text-[#101815] dark:text-[#A6B3AA] hover:text-[#101815] dark:hover:text-white'
              }`}
            >
              {mg}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#4E6055] dark:text-[#A6B3AA]" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Tìm bài tập (Pull Up, Dip, Plank)..."
              aria-label="Tìm kiếm bài tập"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/12 dark:border-white/12 focus:outline-none focus:border-[#B6F36B]"
            />
          </div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'Tất cả' | DifficultyLevel)}
            aria-label="Lọc theo độ khó"
            className="lg:col-span-2 px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/12 dark:border-white/12"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>{d === 'Tất cả' ? 'Mọi độ khó' : d}</option>
            ))}
          </select>
          <select
            value={equipment}
            onChange={(e) => setEquipment(e.target.value as 'Tất cả' | EquipmentType)}
            aria-label="Lọc theo dụng cụ"
            className="lg:col-span-2 px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/12 dark:border-white/12"
          >
            {EQUIPMENTS.map((eq) => (
              <option key={eq} value={eq}>{eq === 'Tất cả' ? 'Mọi dụng cụ' : eq}</option>
            ))}
          </select>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value as 'Tất cả' | TrainingGoal)}
            aria-label="Lọc theo mục tiêu"
            className="lg:col-span-2 px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/12 dark:border-white/12"
          >
            {GOALS.map((g) => (
              <option key={g} value={g}>{g === 'Tất cả' ? 'Mọi mục tiêu' : g}</option>
            ))}
          </select>
          <select
            value={maxDuration}
            onChange={(e) => setMaxDuration(Number(e.target.value))}
            aria-label="Lọc theo thời gian tập"
            className="lg:col-span-2 px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/12 dark:border-white/12 font-mono tabular-nums"
          >
            <option value={10}>≤ 10 phút</option>
            <option value={15}>≤ 15 phút</option>
            <option value={30}>Mọi thời gian</option>
          </select>
        </div>
      </div>

      {/* Main Split: Exercise List + Interactive 3D Detail */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
          <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA] pb-1">
            Hiển thị <span className="font-mono tabular-nums font-semibold text-[#101815] dark:text-white">{filtered.length}</span> bài tập
          </p>
          {filtered.length === 0 ? (
            <div className="rounded-xl p-8 text-center bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10">
              <p className="text-sm font-medium mb-2">Không tìm thấy bài tập phù hợp</p>
              <button
                type="button"
                onClick={() => {
                  setGroup('Tất cả');
                  setDifficulty('Tất cả');
                  setEquipment('Tất cả');
                  setGoal('Tất cả');
                  setMaxDuration(30);
                  setQueryText('');
                }}
                className="text-xs font-semibold text-[#1E5631] dark:text-[#B6F36B] hover:underline cursor-pointer"
              >
                Xóa toàn bộ bộ lọc
              </button>
            </div>
          ) : (
            filtered.map((ex) => {
              const active = ex.id === selected.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedId(ex.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#20392C] text-white border-[#B6F36B]'
                      : 'bg-white dark:bg-[#1B2621] border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-xs ${active ? 'text-[#B6F36B]' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                        {ex.muscleGroup} · {ex.difficulty} · {ex.equipment}
                      </p>
                      <h3 className="font-display text-xl font-bold mt-0.5">{ex.name}</h3>
                      <p className={`text-xs mt-0.5 ${active ? 'text-white/80' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                        {ex.vietnameseName} · {ex.setsReps}
                      </p>
                    </div>
                    <span className={`font-mono text-xs tabular-nums shrink-0 ${active ? 'text-white/80' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                      {ex.durationMin}p
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel with 3D Muscular Mannequin */}
        <div className="lg:col-span-7 space-y-5 lg:sticky lg:top-20">
          <AnatomyViewer3D
            exerciseName={selected.name}
            primaryMuscles={selected.primaryMuscles}
            secondaryMuscles={selected.secondaryMuscles}
            animationType={selected.animationType}
          />

          <div className="rounded-xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#101815]/10 dark:border-white/10 pb-5">
              <div>
                <p className="text-xs text-[#2E6B12] dark:text-[#B6F36B] font-medium">
                  {selected.muscleGroup} · {selected.difficulty} · {selected.goal}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                  {selected.name}
                </h2>
                <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] mt-0.5">
                  {selected.vietnameseName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(selected.id)}
                  aria-label={isFav ? 'Bỏ lưu bài tập' : 'Lưu bài tập yêu thích'}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    isFav
                      ? 'bg-[#B6F36B] text-[#101815] border-[#B6F36B]'
                      : 'border-[#101815]/15 dark:border-white/15 hover:border-[#B6F36B]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {isFav ? 'Đã lưu' : 'Lưu'}
                </button>
              </div>
            </div>

            {/* Key anatomy metadata */}
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Nhóm cơ chính</p>
                <p className="font-semibold mt-0.5 text-[#1E5631] dark:text-[#B6F36B]">
                  {selected.primaryMuscles.map((m) => ANATOMY_LABELS[m]).join(', ')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Nhóm cơ phụ</p>
                <p className="font-medium mt-0.5">
                  {selected.secondaryMuscles.map((m) => ANATOMY_LABELS[m]).join(', ')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Dụng cụ & thời lượng</p>
                <p className="font-medium mt-0.5">{selected.equipment} · {selected.durationMin} phút</p>
              </div>
              <div>
                <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Gợi ý sets × reps</p>
                <p className="font-mono font-medium mt-0.5 tabular-nums">{selected.setsReps} (Nghỉ {selected.restSec}s)</p>
              </div>
            </div>

            {/* Execution steps */}
            <div className="space-y-3">
              <h3 className="font-display text-xl font-bold">Hướng dẫn thực hiện</h3>
              <ol className="space-y-2 text-sm text-[#101815]/90 dark:text-white/90">
                {selected.steps.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="font-mono text-xs text-[#1E5631] dark:text-[#B6F36B] font-semibold mt-0.5 tabular-nums">
                      0{i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-lg bg-[#EEF3EF] dark:bg-[#101815] p-4 text-xs leading-relaxed text-[#4E6055] dark:text-[#A6B3AA]">
              <span className="font-semibold text-[#101815] dark:text-white">Lưu ý an toàn: </span>
              {selected.safetyNote}
            </div>

            {/* Add to workout planner */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#101815]/10 dark:border-white/10">
              <span className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Thêm vào ngày:</span>
              <select
                value={targetDay}
                onChange={(e) => setTargetDay(e.target.value as DayOfWeek)}
                aria-label="Chọn ngày trong lịch tập"
                className="px-3 py-2 text-xs rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>Thứ {d === 'CN' ? 'CN' : d.slice(1)}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B6F36B] text-[#101815] text-xs font-bold hover:bg-[#a5e658] transition-colors cursor-pointer"
              >
                {justAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {justAdded ? `Đã thêm vào ${targetDay}` : 'Thêm vào lịch tập'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
