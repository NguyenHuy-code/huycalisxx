import { useState } from 'react';
import { Check, CheckCircle2, Circle } from 'lucide-react';
import { SKILLS, TRAINING_PROGRAMS } from '../data/content';
import { TrainingProgram } from '../data/types';
import { AnatomyViewer3D } from '../components/AnatomyViewer3D';
import { calculateCompletionRate } from '../utils/calisthenicsMath';

interface ProgramsPageProps {
  initialProgramId?: string;
  onApplyProgram: (program: TrainingProgram) => void;
}

export function ProgramsPage({ initialProgramId, onApplyProgram }: ProgramsPageProps) {
  const [selectedId, setSelectedId] = useState(initialProgramId || TRAINING_PROGRAMS[0].id);
  const [applied, setApplied] = useState(false);

  const selected = TRAINING_PROGRAMS.find((p) => p.id === selectedId) || TRAINING_PROGRAMS[0];

  const handleApply = () => {
    onApplyProgram(selected);
    setApplied(true);
    window.setTimeout(() => setApplied(false), 2200);
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Lộ trình tập luyện</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          4 cấp độ từ Beginner đến Elite
        </h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] max-w-2xl">
          Mỗi chương trình xác định rõ thời lượng, số buổi mỗi tuần, danh sách bài tập, thời gian nghỉ và điều kiện hoàn thành cấp độ.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TRAINING_PROGRAMS.map((prog) => {
          const active = prog.id === selected.id;
          return (
            <button
              key={prog.id}
              type="button"
              onClick={() => setSelectedId(prog.id)}
              className={`text-left rounded-xl p-4 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#20392C] text-white border-[#B6F36B]'
                  : 'bg-white dark:bg-[#1B2621] border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B]/60'
              }`}
            >
              <p className={`font-mono text-xs tabular-nums ${active ? 'text-[#B6F36B]' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                {prog.levelCode} · {prog.durationWeeks} tuần
              </p>
              <p className="font-display text-xl font-bold mt-1">{prog.title}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#101815]/10 dark:border-white/10 pb-6">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-[#4E6055] dark:text-[#A6B3AA] tabular-nums">
              {selected.durationWeeks} tuần · {selected.sessionsPerWeek} buổi/tuần · {selected.sessionMinutes} phút/buổi
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">{selected.title}</h2>
            <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA]">{selected.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {applied && <Check className="w-4 h-4" />}
            {applied ? 'Đã áp dụng vào Lịch tập' : 'Áp dụng vào Lịch tập tuần'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <h3 className="font-display text-xl font-bold">Mục tiêu đầu ra</h3>
            <ul className="space-y-1.5 text-sm text-[#101815]/90 dark:text-white/90">
              {selected.goals.map((g, i) => (
                <li key={i}>• {g}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-[#EEF3EF] dark:bg-[#101815] p-4 space-y-1">
            <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Điều kiện hoàn thành cấp độ</p>
            <p className="text-sm font-semibold">{selected.graduationCriteria}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-2xl font-bold">Lịch tập theo từng ngày</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {selected.schedule.map((day) => (
              <div
                key={day.day}
                className="rounded-xl border border-[#101815]/10 dark:border-white/10 p-5 space-y-3 bg-[#F8FAF8] dark:bg-[#141D19]"
              >
                <div>
                  <p className="text-xs text-[#2E6B12] dark:text-[#B6F36B] font-semibold">{day.day}</p>
                  <h4 className="font-display text-xl font-bold">{day.focus}</h4>
                </div>
                <div className="divide-y divide-[#101815]/8 dark:divide-white/8 text-sm">
                  {day.exercises.map((ex, i) => (
                    <div key={i} className="py-2 flex items-center justify-between gap-3">
                      <span>{ex.name}</span>
                      <span className="font-mono text-xs text-[#4E6055] dark:text-[#A6B3AA] tabular-nums whitespace-nowrap shrink-0">
                        {ex.sets} × {ex.reps} · nghỉ {ex.restSec}s
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface SkillsPageProps {
  initialSkillId?: string;
  completedSkillSteps: string[];
  onToggleSkillStep: (stepId: string) => void;
}

export function SkillsPage({
  initialSkillId,
  completedSkillSteps,
  onToggleSkillStep,
}: SkillsPageProps) {
  const [selectedId, setSelectedId] = useState(initialSkillId || 'muscle-up');
  const selected = SKILLS.find((s) => s.id === selectedId) || SKILLS[0];

  const completedInSkill = selected.steps.filter((st) => completedSkillSteps.includes(st.id)).length;
  const pct = calculateCompletionRate(completedInSkill, selected.steps.length);

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Skill Progression</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Lộ trình chinh phục 9 kỹ năng Calisthenics
        </h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] max-w-2xl">
          Chỉ chuyển sang bước tiếp theo khi bạn đã kiểm soát sạch bước hiện tại. Đánh dấu từng mốc để tích lũy điểm XP.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {SKILLS.map((skill) => {
          const doneCount = skill.steps.filter((s) => completedSkillSteps.includes(s.id)).length;
          const active = skill.id === selected.id;
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => setSelectedId(skill.id)}
              className={`text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#20392C] text-white border-[#B6F36B]'
                  : 'bg-white dark:bg-[#1B2621] border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B]/60'
              }`}
            >
              <p className={`text-[11px] font-mono tabular-nums ${active ? 'text-[#B6F36B]' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                {skill.difficulty} · {doneCount}/{skill.steps.length}
              </p>
              <p className="font-display text-lg font-bold mt-0.5 truncate">{skill.name}</p>
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          <AnatomyViewer3D
            exerciseName={selected.name}
            primaryMuscles={selected.primaryMuscles}
            secondaryMuscles={selected.secondaryMuscles}
            animationType={selected.animationType}
            heightClass="h-[400px] sm:h-[440px]"
          />
          <div className="rounded-xl p-5 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Tiến độ {selected.name}</span>
              <span className="font-mono font-semibold tabular-nums text-[#1E5631] dark:text-[#B6F36B]">
                {completedInSkill}/{selected.steps.length} bước ({pct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#101815]/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#B6F36B] rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA] pt-1 leading-relaxed">
              {selected.summary}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4">
          <div>
            <p className="text-xs text-[#2E6B12] dark:text-[#B6F36B] font-medium">
              {selected.category} · {selected.difficulty}
            </p>
            <h2 className="font-display text-3xl font-bold mt-0.5">{selected.name} Progression</h2>
          </div>
          <div className="space-y-3">
            {selected.steps.map((step, idx) => {
              const done = completedSkillSteps.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onToggleSkillStep(step.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors flex items-start gap-3.5 cursor-pointer ${
                    done
                      ? 'bg-[#20392C]/15 dark:bg-[#20392C] border-[#B6F36B]'
                      : 'bg-[#F8FAF8] dark:bg-[#141D19] border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B]/60'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-[#1E5631] dark:text-[#B6F36B] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#4E6055] dark:text-[#A6B3AA] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-semibold text-sm">
                        Bước {idx + 1}: {step.name}
                      </p>
                      <span className="font-mono text-xs text-[#4E6055] dark:text-[#A6B3AA] tabular-nums shrink-0">
                        {step.target}
                      </span>
                    </div>
                    <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA] mt-1 leading-relaxed">
                      {step.cue}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
