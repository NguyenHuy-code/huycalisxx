import { useMemo, useState } from 'react';
import { Droplets, Plus, RotateCcw } from 'lucide-react';
import { HIGH_PROTEIN_FOODS } from '../data/content';
import { GENERATED_IMAGES } from '../data/types';
import { SafeImage } from '../components/SafeImage';
import {
  ActivityLevel,
  BiologicalSex,
  calculateBmi,
  calculateMacros,
  NutritionGoal,
} from '../utils/calisthenicsMath';

interface NutritionPageProps {
  defaultWeightKg: number;
  defaultHeightCm: number;
  defaultAge: number;
  waterMl: number;
  caloriesConsumed: number;
  onUpdateIntake: (waterMl: number, calories: number) => void;
}

export function NutritionPage({
  defaultWeightKg,
  defaultHeightCm,
  defaultAge,
  waterMl,
  caloriesConsumed,
  onUpdateIntake,
}: NutritionPageProps) {
  const [weightKg, setWeightKg] = useState(defaultWeightKg || 68);
  const [heightCm, setHeightCm] = useState(defaultHeightCm || 173);
  const [age, setAge] = useState(defaultAge || 22);
  const [sex, setSex] = useState<BiologicalSex>('male');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<NutritionGoal>('maintain');

  const bmiResult = useMemo(() => calculateBmi(weightKg, heightCm), [weightKg, heightCm]);
  const macros = useMemo(
    () => calculateMacros({ weightKg, heightCm, age, sex, activity, goal }),
    [weightKg, heightCm, age, sex, activity, goal],
  );

  const waterPct = Math.min(100, Math.round((waterMl / Math.max(1, macros.waterMl)) * 100));
  const calPct = Math.min(100, Math.round((caloriesConsumed / Math.max(1, macros.targetCalories)) * 100));

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Dinh dưỡng & phục hồi</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Công cụ tính BMI, TDEE, Protein & theo dõi nước uống
        </h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] max-w-2xl">
          Lưu ý: Các chỉ số dưới đây là ước tính tham khảo theo công thức Mifflin-St Jeor, không thay thế tư vấn dinh dưỡng hoặc y tế chuyên môn.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Calculator Inputs */}
        <div className="lg:col-span-5 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4">
          <h2 className="font-display text-2xl font-bold">Thông số cơ thể</h2>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Cân nặng (kg)</span>
              <input
                type="number"
                min={30}
                max={200}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 60)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Chiều cao (cm)</span>
              <input
                type="number"
                min={120}
                max={230}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value) || 170)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Tuổi</span>
              <input
                type="number"
                min={12}
                max={100}
                value={age}
                onChange={(e) => setAge(Number(e.target.value) || 20)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Giới tính sinh học</span>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as BiologicalSex)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 text-sm"
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </label>
          </div>

          <label className="space-y-1 block text-xs">
            <span className="text-[#4E6055] dark:text-[#A6B3AA]">Mức độ vận động</span>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as ActivityLevel)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 text-sm"
            >
              <option value="sedentary">Ít vận động</option>
              <option value="light">Tập nhẹ (1–2 buổi/tuần)</option>
              <option value="moderate">Trung bình (3–4 buổi/tuần)</option>
              <option value="active">Năng động (5–6 buổi/tuần)</option>
              <option value="athlete">Vận động viên (tập hàng ngày)</option>
            </select>
          </label>

          <div className="space-y-1.5 text-xs">
            <span className="text-[#4E6055] dark:text-[#A6B3AA] block">Mục tiêu</span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { key: 'cut', label: 'Giảm mỡ' },
                { key: 'maintain', label: 'Giữ cân' },
                { key: 'bulk', label: 'Tăng cơ' },
              ].map((g) => (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setGoal(g.key as NutritionGoal)}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    goal === g.key
                      ? 'bg-[#B6F36B] text-[#101815]'
                      : 'bg-[#EEF2EF] dark:bg-[#101815] text-[#4E6055] dark:text-[#A6B3AA]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results + Trackers */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: `BMI · ${bmiResult.category}`, value: String(bmiResult.bmi) },
              { label: 'TDEE ước tính', value: `${macros.tdee} kcal` },
              { label: 'Mục tiêu Calo', value: `${macros.targetCalories} kcal` },
              { label: 'Protein gợi ý', value: `${macros.proteinG}g` },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl p-4 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10"
              >
                <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">{item.label}</p>
                <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1 text-[#1E5631] dark:text-[#B6F36B]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Macro breakdown + Daily Tracker */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl p-5 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-[#1E5631] dark:text-[#B6F36B]" />
                  Nước uống hôm nay
                </h3>
                <span className="font-mono text-xs tabular-nums text-[#4E6055] dark:text-[#A6B3AA]">
                  {waterMl} / {macros.waterMl} ml
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#101815]/10 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-[#42C6A6] rounded-full transition-all duration-300" style={{ width: `${waterPct}%` }} />
              </div>
              <div className="flex gap-2 pt-1">
                {[250, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => onUpdateIntake(waterMl + amt, caloriesConsumed)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-[#EEF2EF] dark:bg-[#101815] text-xs font-semibold hover:bg-[#B6F36B] hover:text-[#101815] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {amt}ml
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onUpdateIntake(0, caloriesConsumed)}
                  aria-label="Đặt lại lượng nước"
                  className="px-3 py-2 rounded-lg border border-[#101815]/15 dark:border-white/15 text-[#4E6055] dark:text-[#A6B3AA] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">Calo đã nạp</h3>
                <span className="font-mono text-xs tabular-nums text-[#4E6055] dark:text-[#A6B3AA]">
                  {caloriesConsumed} / {macros.targetCalories} kcal
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#101815]/10 dark:bg-white/10 overflow-hidden">
                <div className="h-full bg-[#B6F36B] rounded-full transition-all duration-300" style={{ width: `${calPct}%` }} />
              </div>
              <div className="flex gap-2 pt-1">
                {[300, 600].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => onUpdateIntake(waterMl, caloriesConsumed + amt)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-[#EEF2EF] dark:bg-[#101815] text-xs font-semibold hover:bg-[#B6F36B] hover:text-[#101815] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {amt} kcal
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onUpdateIntake(waterMl, 0)}
                  aria-label="Đặt lại lượng calo"
                  className="px-3 py-2 rounded-lg border border-[#101815]/15 dark:border-white/15 text-[#4E6055] dark:text-[#A6B3AA] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl p-5 bg-[#20392C] text-white grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-[#A6B3AA]">Protein</p>
              <p className="font-mono text-2xl font-bold text-[#B6F36B] tabular-nums">{macros.proteinG}g</p>
            </div>
            <div>
              <p className="text-xs text-[#A6B3AA]">Carbohydrate</p>
              <p className="font-mono text-2xl font-bold tabular-nums">{macros.carbsG}g</p>
            </div>
            <div>
              <p className="text-xs text-[#A6B3AA]">Chất béo tốt</p>
              <p className="font-mono text-2xl font-bold tabular-nums">{macros.fatG}g</p>
            </div>
          </div>
        </div>
      </div>

      {/* High-Protein Foods + Recovery Section */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-[#101815]/10 dark:border-white/10 bg-white dark:bg-[#1B2621] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#101815]/10 dark:border-white/10">
            <h2 className="font-display text-2xl font-bold">Thực phẩm giàu Protein cho người tập Calisthenics</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#101815]/10 dark:border-white/10 text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                  <th className="px-6 py-3 font-medium">Thực phẩm</th>
                  <th className="px-4 py-3 font-medium">Khẩu phần</th>
                  <th className="px-4 py-3 font-medium text-right">Protein</th>
                  <th className="px-6 py-3 font-medium text-right">Calo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101815]/8 dark:divide-white/8">
                {HIGH_PROTEIN_FOODS.map((food) => (
                  <tr key={food.name}>
                    <td className="px-6 py-3 font-medium">{food.name}</td>
                    <td className="px-4 py-3 text-[#4E6055] dark:text-[#A6B3AA]">{food.serving}</td>
                    <td className="px-4 py-3 text-right font-mono text-[#1E5631] dark:text-[#B6F36B] font-semibold tabular-nums">
                      {food.protein}g
                    </td>
                    <td className="px-6 py-3 text-right font-mono tabular-nums">{food.calories} kcal</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#101815]/10 dark:border-white/10 bg-white dark:bg-[#1B2621] flex flex-col">
          <div className="aspect-[16/10] w-full bg-[#101815]">
            <SafeImage
              src={GENERATED_IMAGES.nutritionMealPrep}
              alt="Bữa ăn giàu đạm cho người tập Calisthenics"
              fallbackTitle="Dinh dưỡng phục hồi"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 space-y-3 flex-1">
            <h2 className="font-display text-2xl font-bold">Phục hồi & Mobility</h2>
            <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
              • Giấc ngủ: Tối ưu 7–9 tiếng/đêm để phục hồi hệ thần kinh và tái tạo sợi cơ.
            </p>
            <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
              • Giãn cơ & Mobility: Dành 10–15 phút vào ngày nghỉ cho cổ tay, vai trước, cơ ngực và hông.
            </p>
            <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
              • Phòng tránh chấn thương: Luôn thực hiện tuần Deload (giảm 40% volume) mỗi 6–8 tuần tập cường độ cao.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
