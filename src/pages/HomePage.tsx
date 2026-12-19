import { ArrowRight } from 'lucide-react';
import { AppRoute, GENERATED_IMAGES, TrainingProgram } from '../data/types';
import { SKILLS, TESTIMONIALS, TRAINING_PROGRAMS } from '../data/content';
import { EXERCISES } from '../data/exercises';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  onNavigate: (route: AppRoute, payload?: { exerciseId?: string; skillId?: string; programId?: string }) => void;
  streakDays: number;
  weeklyGoalPct: number;
  memberCount: number;
  customExercisesCount: number;
}

export function HomePage({
  onNavigate,
  streakDays,
  weeklyGoalPct,
  memberCount,
  customExercisesCount,
}: HomePageProps) {
  const featuredSkills = [
    SKILLS.find((s) => s.id === 'muscle-up')!,
    SKILLS.find((s) => s.id === 'front-lever')!,
    SKILLS.find((s) => s.id === 'handstand')!,
    SKILLS.find((s) => s.id === 'planche')!,
    SKILLS.find((s) => s.id === 'back-lever')!,
    SKILLS.find((s) => s.id === 'l-sit')!,
  ];

  const comparisonRows = [
    { label: 'Dụng cụ yêu cầu', cali: 'Trọng lượng cơ thể, xà đơn, parallettes', gym: 'Tạ đòn, tạ đơn, máy tập cô lập' },
    { label: 'Địa điểm tập', cali: 'Tại nhà, công viên, ngoài trời', gym: 'Phòng tập chuyên dụng' },
    { label: 'Kiểu phát triển', cali: 'Sức mạnh tương đối, thăng bằng, core', gym: 'Tải trọng tuyệt đối, cô lập từng cơ' },
    { label: 'Kỹ năng mục tiêu', cali: 'Muscle Up, Front Lever, Planche, Handstand', gym: 'Squat, Bench Press, Deadlift mức tạ' },
  ];

  return (
    <div className="space-y-16 lg:space-y-24 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#101815]/10 dark:border-white/10 min-h-[500px] lg:min-h-[560px] flex items-end">
        <SafeImage
          src={GENERATED_IMAGES.heroMuscleUp}
          alt="Vận động viên Calisthenics thực hiện Muscle Up tại công viên"
          fallbackTitle="HUY CALISXX"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101815] via-[#101815]/70 to-[#101815]/25" />

        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-5">
            <p className="text-xs font-medium tracking-widest uppercase text-[#B6F36B]">
              Master Your Body · Master Your Strength
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.03] tracking-tight">
              Build your body, master your strength.
            </h1>
            <p className="text-base sm:text-lg text-[#D0DBD3] max-w-xl leading-relaxed">
              Khám phá sức mạnh cơ thể thông qua Calisthenics với thư viện 3D cơ bắp tương tác, lộ trình 4 cấp độ, hệ thống kỹ năng và nhật ký theo dõi tiến độ.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('programs')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Bắt đầu tập luyện
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('exercises')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 text-white border border-white/25 text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Khám phá bài tập 3D
              </button>
            </div>
          </div>

          {/* Personal Progress Summary Block */}
          <div className="shrink-0 w-full lg:w-64 rounded-xl bg-[#101815]/90 border border-white/15 p-5 grid grid-cols-2 lg:grid-cols-1 gap-4">
            <div>
              <p className="text-xs text-[#A6B3AA]">Chuỗi tập luyện</p>
              <p className="font-display text-3xl font-bold text-[#B6F36B] tabular-nums mt-0.5">
                {streakDays} ngày
              </p>
            </div>
            <div className="lg:border-t lg:border-white/10 lg:pt-4">
              <div className="flex items-baseline justify-between text-xs text-[#A6B3AA] mb-1.5">
                <span>Mục tiêu tuần</span>
                <span className="font-mono text-white tabular-nums">{weeklyGoalPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#B6F36B] rounded-full transition-all duration-300"
                  style={{ width: `${weeklyGoalPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-column Platform KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#101815]/10 dark:border-white/10 py-8 gap-6">
        {[
          { label: 'Bài tập có hướng dẫn 3D', value: `${EXERCISES.length + customExercisesCount}` },
          { label: 'Chương trình tập luyện', value: `${TRAINING_PROGRAMS.length} cấp độ` },
          { label: 'Kỹ năng Progression', value: `${SKILLS.length} kỹ năng` },
          { label: 'Thành viên cộng đồng', value: `${memberCount.toLocaleString('vi-VN')}+` },
        ].map((stat) => (
          <div key={stat.label} className="space-y-1">
            <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums text-[#101815] dark:text-white">
              {stat.value}
            </p>
            <p className="text-xs sm:text-sm text-[#4E6055] dark:text-[#A6B3AA]">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Giới thiệu Calisthenics */}
      <section className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">
            01. Giới thiệu nền tảng
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101815] dark:text-white leading-tight">
            Calisthenics là gì và vì sao nên bắt đầu ngay hôm nay?
          </h2>
          <p className="text-sm sm:text-base text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
            Calisthenics là nghệ thuật sử dụng chính trọng lượng cơ thể làm kháng lực để xây dựng cơ bắp, sức mạnh tương đối, độ linh hoạt khớp và khả năng kiểm soát không gian.
          </p>
          <div className="pt-2 space-y-3 text-sm text-[#101815] dark:text-white/90">
            <p>• Tự chủ hoàn toàn: tập mọi lúc tại nhà hoặc công viên ngoài trời.</p>
            <p>• Phát triển đồng bộ: mỗi động tác đều rèn core, xương bả vai và lực nắm.</p>
            <p>• Mục tiêu truyền cảm hứng: tiến bộ rõ rệt từ cái Pull Up đầu tiên đến Muscle Up, Planche.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E5631] dark:text-[#B6F36B] hover:underline pt-2 cursor-pointer"
          >
            Đọc thư viện kiến thức Calisthenics
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#101815]/10 dark:border-white/10 bg-white dark:bg-[#1B2621] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#101815]/10 dark:border-white/10">
            <h3 className="font-display text-xl font-bold">So sánh Calisthenics và Gym truyền thống</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#101815]/10 dark:border-white/10 text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                  <th className="px-6 py-3 font-medium">Tiêu chí</th>
                  <th className="px-6 py-3 font-medium text-[#1E5631] dark:text-[#B6F36B]">Calisthenics</th>
                  <th className="px-6 py-3 font-medium">Gym truyền thống</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101815]/8 dark:divide-white/8">
                {comparisonRows.map((row) => (
                  <tr key={row.label}>
                    <td className="px-6 py-3.5 font-medium whitespace-nowrap">{row.label}</td>
                    <td className="px-6 py-3.5 text-[#101815] dark:text-white/95">{row.cali}</td>
                    <td className="px-6 py-3.5 text-[#4E6055] dark:text-[#A6B3AA]">{row.gym}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Featured Training Programs */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">02. Lộ trình bài bản</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
              Chương trình tập luyện 4 cấp độ
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('programs')}
            className="text-sm font-semibold text-[#1E5631] dark:text-[#B6F36B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Xem toàn bộ giáo án →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRAINING_PROGRAMS.map((prog: TrainingProgram, idx: number) => (
            <button
              key={prog.id}
              type="button"
              onClick={() => onNavigate('programs', { programId: prog.id })}
              className="group text-left rounded-xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B] transition-colors flex flex-col justify-between gap-5 cursor-pointer"
            >
              <div className="space-y-3">
                <p className="text-xs font-mono text-[#4E6055] dark:text-[#A6B3AA] tabular-nums">
                  0{idx + 1} · {prog.durationWeeks} tuần · {prog.sessionsPerWeek} buổi/tuần
                </p>
                <h3 className="font-display text-2xl font-bold leading-snug group-hover:text-[#1E5631] dark:group-hover:text-[#B6F36B] transition-colors">
                  {prog.title}
                </h3>
                <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
                  {prog.subtitle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101815] dark:text-white">
                Khám phá lộ trình
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Skills Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">03. Chinh phục kỹ năng</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
              Hệ thống Progression từ cơ bản đến đỉnh cao
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('skills')}
            className="text-sm font-semibold text-[#1E5631] dark:text-[#B6F36B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Xem 9 kỹ năng →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredSkills.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => onNavigate('skills', { skillId: skill.id })}
              className="group text-left rounded-xl overflow-hidden bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B] transition-colors flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#101815]">
                <SafeImage
                  src={skill.image}
                  alt={skill.name}
                  fallbackTitle={skill.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                    {skill.category} · {skill.difficulty} · {skill.steps.length} bước
                  </p>
                  <h3 className="font-display text-2xl font-bold group-hover:text-[#1E5631] dark:group-hover:text-[#B6F36B] transition-colors">
                    {skill.name}
                  </h3>
                  <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] line-clamp-2">
                    {skill.summary}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">04. Cộng đồng thực tế</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
            Kết quả từ thành viên HUY CALISXX
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="rounded-xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 flex flex-col justify-between gap-5"
            >
              <p className="text-sm leading-relaxed text-[#101815]/90 dark:text-white/90">
                “{item.quote}”
              </p>
              <div className="border-t border-[#101815]/10 dark:border-white/10 pt-3">
                <p className="font-semibold text-sm">{item.name}</p>
                <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">{item.role}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
