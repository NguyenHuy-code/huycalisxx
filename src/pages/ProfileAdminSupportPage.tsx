import { FormEvent, useState } from 'react';
import { ChevronDown, LogIn, LogOut, ShieldCheck, Trash2 } from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { FAQS, SKILLS, TRAINING_PROGRAMS } from '../data/content';
import {
  CatalogCustomItem,
  CommunityPostItem,
  ReportItem,
  UserProfileState,
} from '../data/types';

interface ProfilePageProps {
  profile: UserProfileState;
  isSignedIn: boolean;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveProfile: (updates: Partial<UserProfileState>) => void;
  onResetLocalData: () => void;
}

export function ProfilePage({
  profile,
  isSignedIn,
  isAdmin,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onResetLocalData,
}: ProfilePageProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [age, setAge] = useState(String(profile.age));
  const [heightCm, setHeightCm] = useState(String(profile.heightCm));
  const [weightKg, setWeightKg] = useState(String(profile.weightKg));
  const [level, setLevel] = useState(profile.level);
  const [goal, setGoal] = useState(profile.goal);
  const [privacyPublic, setPrivacyPublic] = useState(profile.privacyPublic);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const favoriteExercises = EXERCISES.filter((e) => profile.favorites.includes(e.id));

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      displayName: displayName.trim() || profile.displayName,
      age: Number(age) || profile.age,
      heightCm: Number(heightCm) || profile.heightCm,
      weightKg: Number(weightKg) || profile.weightKg,
      level,
      goal: goal.trim() || profile.goal,
      privacyPublic,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Hồ sơ cá nhân</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">
            {profile.displayName}
          </h1>
          <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA] mt-1">
            {profile.level} · Tham gia {profile.joinedLabel} {isAdmin ? '· Quản trị viên' : ''}
          </p>
        </div>

        <div className="flex gap-2">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#101815]/15 dark:border-white/15 text-sm font-semibold hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Đăng nhập bằng Google
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold">Chỉnh sửa thông tin</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Tên hiển thị</span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Tuổi</span>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Trình độ</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as UserProfileState['level'])}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Elite">Elite</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Chiều cao (cm)</span>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Cân nặng (kg)</span>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 font-mono text-sm tabular-nums"
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#4E6055] dark:text-[#A6B3AA]">Mục tiêu tập luyện</span>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 text-sm"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#4E6055] dark:text-[#A6B3AA] pt-1">
            <input
              type="checkbox"
              checked={privacyPublic}
              onChange={(e) => setPrivacyPublic(e.target.checked)}
              className="accent-[#B6F36B]"
            />
            Hiển thị tên và XP trên bảng xếp hạng cộng đồng
          </label>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
            >
              Lưu hồ sơ
            </button>
            {savedNotice && <span className="text-xs text-[#1E5631] dark:text-[#B6F36B]">Đã cập nhật!</span>}
          </div>
        </form>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h2 className="font-display text-2xl font-bold">Bài tập đã lưu ({favoriteExercises.length})</h2>
            {favoriteExercises.length === 0 ? (
              <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                Chưa lưu bài tập nào. Bấm “Lưu” trong Thư viện bài tập để xem lại nhanh.
              </p>
            ) : (
              <ul className="divide-y divide-[#101815]/8 dark:divide-white/8 text-sm">
                {favoriteExercises.map((ex) => (
                  <li key={ex.id} className="py-2 flex items-center justify-between">
                    <span className="font-medium">{ex.name}</span>
                    <span className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">{ex.muscleGroup}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h3 className="font-display text-xl font-bold">Quyền riêng tư & dữ liệu</h3>
            <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
              Email tài khoản Google được cô lập trong vùng dữ liệu riêng tư chỉ chủ tài khoản mới truy cập được. Bạn có thể đặt lại dữ liệu cục bộ trên trình duyệt bất kỳ lúc nào.
            </p>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Đặt lại dữ liệu tập luyện cục bộ
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetLocalData();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Xác nhận đặt lại
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded border border-[#101815]/15 dark:border-white/15 text-xs cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AdminPageProps {
  isAdmin: boolean;
  isSignedIn: boolean;
  onSignIn: () => void;
  catalogItems: CatalogCustomItem[];
  onAddCatalogItem: (item: Omit<CatalogCustomItem, 'id'>) => void;
  onDeleteCatalogItem: (id: string) => void;
  posts: CommunityPostItem[];
  reports: ReportItem[];
  onRemovePost: (postId: string) => void;
  onResolveReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
}

export function AdminPage({
  isAdmin,
  isSignedIn,
  onSignIn,
  catalogItems,
  onAddCatalogItem,
  onDeleteCatalogItem,
  posts,
  reports,
  onRemovePost,
  onResolveReport,
}: AdminPageProps) {
  const [itemType, setItemType] = useState<CatalogCustomItem['itemType']>('exercise');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Lưng');
  const [difficulty, setDifficulty] = useState('Trung bình');
  const [summary, setSummary] = useState('');

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-[#1E5631] dark:text-[#B6F36B] mx-auto" />
        <h1 className="font-display text-4xl font-bold">Khu vực quản trị Admin</h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
          Trang quản trị chỉ dành cho tài khoản quản trị viên đã xác thực (RBAC). Vui lòng đăng nhập bằng tài khoản Admin để quản lý bài tập, bài viết, thử thách và báo cáo cộng đồng.
        </p>
        {!isSignedIn && (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Đăng nhập Google
          </button>
        )}
      </div>
    );
  }

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || summary.trim().length < 4) return;
    onAddCatalogItem({
      itemType,
      title: title.trim(),
      category: category.trim(),
      difficulty,
      summary: summary.trim(),
    });
    setTitle('');
    setSummary('');
  };

  return (
    <div className="space-y-8 pb-16">
      <div>
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Admin Dashboard</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">
          Quản trị nội dung & kiểm duyệt cộng đồng
        </h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Bài tập hệ thống + tùy chỉnh', value: String(EXERCISES.length + catalogItems.filter((i) => i.itemType === 'exercise').length) },
          { label: 'Chương trình & Kỹ năng', value: `${TRAINING_PROGRAMS.length} / ${SKILLS.length}` },
          { label: 'Bài viết cộng đồng', value: String(posts.length) },
          { label: 'Báo cáo chờ xử lý', value: String(reports.filter((r) => r.status === 'open').length) },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl p-5 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10">
            <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">{kpi.label}</p>
            <p className="font-display text-3xl font-bold tabular-nums mt-1 text-[#1E5631] dark:text-[#B6F36B]">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3"
        >
          <h2 className="font-display text-2xl font-bold">Thêm mục mới vào hệ thống</h2>
          <select
            value={itemType}
            onChange={(e) => setItemType(e.target.value as CatalogCustomItem['itemType'])}
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
          >
            <option value="exercise">Bài tập mới</option>
            <option value="article">Bài viết kiến thức</option>
            <option value="challenge">Thử thách mới</option>
            <option value="program">Lộ trình ghi chú</option>
          </select>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề..."
            required
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Nhóm cơ / Danh mục"
              className="px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
            />
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
            >
              <option value="Cơ bản">Cơ bản</option>
              <option value="Trung bình">Trung bình</option>
              <option value="Nâng cao">Nâng cao</option>
              <option value="Chuyên sâu">Chuyên sâu</option>
            </select>
          </div>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            placeholder="Mô tả chi tiết / hướng dẫn thực hiện..."
            required
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
          >
            Xuất bản nội dung
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h2 className="font-display text-2xl font-bold">Nội dung tùy chỉnh ({catalogItems.length})</h2>
            {catalogItems.length === 0 ? (
              <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Chưa có mục tùy chỉnh nào.</p>
            ) : (
              <div className="divide-y divide-[#101815]/8 dark:divide-white/8 text-sm">
                {catalogItems.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                        {item.itemType} · {item.category} · {item.difficulty}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCatalogItem(item.id)}
                      aria-label={`Xóa ${item.title}`}
                      className="p-1.5 text-red-500 hover:bg-red-500/10 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h2 className="font-display text-2xl font-bold">Báo cáo vi phạm ({reports.length})</h2>
            {reports.length === 0 ? (
              <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Không có báo cáo vi phạm nào.</p>
            ) : (
              <div className="divide-y divide-[#101815]/8 dark:divide-white/8 text-xs">
                {reports.map((rep) => (
                  <div key={rep.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">Bài viết: {rep.postId}</p>
                      <p className="text-[#4E6055] dark:text-[#A6B3AA]">{rep.reason} · Trạng thái: {rep.status}</p>
                    </div>
                    {rep.status === 'open' && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onRemovePost(rep.postId);
                            onResolveReport(rep.id, 'resolved');
                          }}
                          className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                        >
                          Gỡ bài
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveReport(rep.id, 'dismissed')}
                          className="px-2.5 py-1 rounded border border-[#101815]/15 dark:border-white/15 cursor-pointer"
                        >
                          Bỏ qua
                        </button>
                      </div>
                    )}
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

export function SupportPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || message.trim().length < 5) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Hỗ trợ</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">Câu hỏi thường gặp & Liên hệ</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.q} className="rounded-xl bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-sm text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold">Gửi câu hỏi trực tiếp</h2>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Họ và tên"
            required
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email liên hệ"
            required
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
          />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="Nội dung cần hỗ trợ..."
            required
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
          >
            Gửi tin nhắn
          </button>
          {submitted && (
            <p className="text-xs text-[#1E5631] dark:text-[#B6F36B]">
              Cảm ơn bạn! Đội ngũ HUY CALISXX đã tiếp nhận câu hỏi.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
