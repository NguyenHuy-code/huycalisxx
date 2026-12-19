import { FormEvent, useMemo, useState } from 'react';
import { Award, CheckCircle2, Flag, Heart, MessageSquare, Send, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, CHALLENGES } from '../data/content';
import {
  CatalogCustomItem,
  CommunityPostItem,
  GENERATED_IMAGES,
  LeaderboardMember,
  UserProfileState,
} from '../data/types';
import { SafeImage } from '../components/SafeImage';
import { calculateXpLevel } from '../utils/calisthenicsMath';

interface CommunityPageProps {
  posts: CommunityPostItem[];
  onCreatePost: (group: CommunityPostItem['group'], title: string, body: string) => void;
  onLikePost: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onReportPost: (postId: string, reason: string) => void;
}

const GROUPS: Array<'Tất cả' | CommunityPostItem['group']> = [
  'Tất cả',
  'Người mới',
  'Muscle Up',
  'Planche',
  'Front Lever',
  'Handstand',
  'Street Workout VN',
];

export function CommunityPage({
  posts,
  onCreatePost,
  onLikePost,
  onAddComment,
  onReportPost,
}: CommunityPageProps) {
  const [activeGroup, setActiveGroup] = useState<'Tất cả' | CommunityPostItem['group']>('Tất cả');
  const [postGroup, setPostGroup] = useState<CommunityPostItem['group']>('Người mới');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const visiblePosts = useMemo(() => {
    return posts.filter((p) => p.status !== 'removed' && (activeGroup === 'Tất cả' || p.group === activeGroup));
  }, [posts, activeGroup]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2 || body.trim().length < 4) return;
    onCreatePost(postGroup, title.trim(), body.trim());
    setTitle('');
    setBody('');
    setFeedback('Đã đăng bài chia sẻ lên cộng đồng.');
    window.setTimeout(() => setFeedback(null), 2400);
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="relative rounded-2xl overflow-hidden border border-[#101815]/10 dark:border-white/10 min-h-[210px] flex items-end p-6 sm:p-8">
        <SafeImage
          src={GENERATED_IMAGES.communityPark}
          alt="Cộng đồng Street Workout Việt Nam"
          fallbackTitle="Cộng đồng HUY CALISXX"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101815] via-[#101815]/65 to-transparent" />
        <div className="relative z-10 max-w-2xl">
          <p className="text-xs font-medium text-[#B6F36B]">Cộng đồng Calisthenics</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1">
            Chia sẻ kinh nghiệm, giữ kỷ luật cùng nhau
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGroup(g)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeGroup === g
                ? 'bg-[#B6F36B] text-[#101815]'
                : 'bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 text-[#4E6055] dark:text-[#A6B3AA]'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4 lg:sticky lg:top-20"
        >
          <h2 className="font-display text-2xl font-bold">Đăng bài chia sẻ</h2>
          <select
            value={postGroup}
            onChange={(e) => setPostGroup(e.target.value as CommunityPostItem['group'])}
            aria-label="Chọn nhóm đăng bài"
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
          >
            {GROUPS.filter((g) => g !== 'Tất cả').map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề ngắn gọn..."
            required
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 focus:outline-none focus:border-[#B6F36B]"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            placeholder="Chia sẻ tiến độ, mẹo kỹ thuật hoặc câu hỏi..."
            required
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 focus:outline-none focus:border-[#B6F36B]"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] text-sm font-bold hover:bg-[#a5e658] cursor-pointer"
          >
            Đăng bài viết
          </button>
          {feedback && <p className="text-xs text-[#1E5631] dark:text-[#B6F36B]">{feedback}</p>}
          <p className="text-[11px] text-[#4E6055] dark:text-[#A6B3AA] leading-relaxed">
            Quy định: Tôn trọng thành viên, không spam quảng cáo và luôn đặt an toàn luyện tập lên hàng đầu.
          </p>
        </form>

        <div className="lg:col-span-8 space-y-4">
          {visiblePosts.length === 0 ? (
            <div className="rounded-xl p-10 text-center bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10">
              <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA]">Chưa có bài viết nào trong nhóm này.</p>
            </div>
          ) : (
            visiblePosts.map((post) => (
              <article
                key={post.id}
                className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-4"
              >
                <div>
                  <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                    <span className="font-semibold text-[#1E5631] dark:text-[#B6F36B]">{post.group}</span>
                    {' · '}
                    {post.authorName}
                    {' · '}
                    {post.createdAtLabel}
                  </p>
                  <h3 className="font-display text-2xl font-bold mt-1">{post.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#101815]/90 dark:text-white/90">{post.body}</p>
                {post.image && (
                  <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#101815]">
                    <SafeImage src={post.image} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#101815]/10 dark:border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => onLikePost(post.id)}
                    className="inline-flex items-center gap-1.5 text-[#4E6055] dark:text-[#A6B3AA] hover:text-[#1E5631] dark:hover:text-[#B6F36B] cursor-pointer"
                  >
                    <Heart className="w-4 h-4" />
                    <span className="font-mono tabular-nums">{post.likesCount}</span>
                    Thích
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenCommentsId(openCommentsId === post.id ? null : post.id)}
                    className="inline-flex items-center gap-1.5 text-[#4E6055] dark:text-[#A6B3AA] hover:text-[#101815] dark:hover:text-white cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="font-mono tabular-nums">{post.comments?.length ?? post.commentsCount}</span>
                    Bình luận
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportingId(reportingId === post.id ? null : post.id)}
                    className="ml-auto inline-flex items-center gap-1 text-[#4E6055] dark:text-[#A6B3AA] hover:text-red-500 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Báo cáo
                  </button>
                </div>

                {reportingId === post.id && (
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Nhập lý do báo cáo vi phạm..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (reportReason.trim().length < 3) return;
                        onReportPost(post.id, reportReason.trim());
                        setReportReason('');
                        setReportingId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Gửi
                    </button>
                  </div>
                )}

                {openCommentsId === post.id && (
                  <div className="space-y-3 pt-3 border-t border-[#101815]/8 dark:border-white/8">
                    {(post.comments || []).map((c) => (
                      <div key={c.id} className="text-xs bg-[#F4F7F5] dark:bg-[#101815] rounded-lg px-3 py-2">
                        <span className="font-semibold">{c.authorName}</span>
                        <span className="text-[#4E6055] dark:text-[#A6B3AA]"> · {c.createdAtLabel}</span>
                        <p className="mt-1 text-[#101815]/90 dark:text-white/90">{c.text}</p>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Viết bình luận..."
                        className="flex-1 px-3 py-2 text-xs rounded-lg bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!commentText.trim()) return;
                          onAddComment(post.id, commentText.trim());
                          setCommentText('');
                        }}
                        aria-label="Gửi bình luận"
                        className="px-3 py-2 rounded-lg bg-[#B6F36B] text-[#101815] cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface ChallengesPageProps {
  profile: UserProfileState;
  leaderboard: LeaderboardMember[];
  workoutLogsCount: number;
  maxPullUp: number;
  onToggleChallenge: (challengeId: string, xpReward: number) => void;
  customChallenges: CatalogCustomItem[];
}

export function ChallengesPage({
  profile,
  leaderboard,
  workoutLogsCount,
  maxPullUp,
  onToggleChallenge,
  customChallenges,
}: ChallengesPageProps) {
  const xpInfo = calculateXpLevel(profile.xp);

  const allChallenges = [
    ...CHALLENGES,
    ...customChallenges.map((c) => ({
      id: `custom-ch-${c.id}`,
      title: c.title,
      days: 14,
      xpReward: 200,
      target: c.category,
      description: c.summary,
      difficulty: 'Trung bình' as const,
    })),
  ];

  const isUnlocked = (id: string) => {
    if (id === 'ach-first') return workoutLogsCount >= 1;
    if (id === 'ach-7streak') return profile.streakDays >= 7;
    if (id === 'ach-pullup') return maxPullUp >= 10;
    if (id === 'ach-consistency') return profile.completedChallenges.includes('ch-30d-consistency');
    if (id === 'ach-skill') return profile.completedSkills.length >= 4;
    return false;
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="rounded-2xl p-6 sm:p-8 bg-[#20392C] text-white border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#B6F36B]">Thử thách & Thành tích</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            Cấp {xpInfo.level} · {xpInfo.title}
          </h1>
          <p className="text-sm text-[#D0DBD3]">
            Tổng điểm XP: <span className="font-mono text-[#B6F36B] font-semibold tabular-nums">{profile.xp.toLocaleString('vi-VN')} XP</span> · Chuỗi {profile.streakDays} ngày
          </p>
        </div>
        <div className="w-full lg:w-72 space-y-2">
          <div className="flex justify-between text-xs text-[#D0DBD3]">
            <span>Tiến tới Cấp {xpInfo.level + 1}</span>
            <span className="font-mono tabular-nums">{xpInfo.currentLevelXp}/{xpInfo.nextLevelXp} XP</span>
          </div>
          <div className="h-2.5 rounded-full bg-black/40 overflow-hidden">
            <div className="h-full bg-[#B6F36B] rounded-full transition-all duration-300" style={{ width: `${xpInfo.progressPct}%` }} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-bold">Thử thách đang mở</h2>
          {allChallenges.map((ch) => {
            const done = profile.completedChallenges.includes(ch.id);
            return (
              <div
                key={ch.id}
                className={`rounded-xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  done
                    ? 'bg-[#20392C]/15 dark:bg-[#20392C] border-[#B6F36B]'
                    : 'bg-white dark:bg-[#1B2621] border-[#101815]/10 dark:border-white/10'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">
                    {ch.difficulty} · {ch.days} ngày · Mục tiêu: {ch.target}
                  </p>
                  <h3 className="font-display text-2xl font-bold">{ch.title}</h3>
                  <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">{ch.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleChallenge(ch.id, ch.xpReward)}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    done
                      ? 'bg-[#101815] text-[#B6F36B] border border-[#B6F36B]'
                      : 'bg-[#B6F36B] text-[#101815] hover:bg-[#a5e658]'
                  }`}
                >
                  {done && <CheckCircle2 className="w-4 h-4" />}
                  {done ? `Đã nhận +${ch.xpReward} XP` : `Hoàn thành (+${ch.xpReward} XP)`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Achievements */}
          <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-[#1E5631] dark:text-[#B6F36B]" />
              Huy hiệu thành tích
            </h2>
            <div className="divide-y divide-[#101815]/8 dark:divide-white/8">
              {ACHIEVEMENTS.map((a) => {
                const unlocked = isUnlocked(a.id);
                return (
                  <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className={`text-sm font-semibold ${unlocked ? '' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                        {a.title}
                      </p>
                      <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">{a.condition}</p>
                    </div>
                    <span className={`font-mono text-xs tabular-nums shrink-0 ${unlocked ? 'text-[#1E5631] dark:text-[#B6F36B] font-semibold' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                      {unlocked ? 'Đã mở' : 'Khóa'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="rounded-2xl p-6 bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 space-y-3">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#1E5631] dark:text-[#B6F36B]" />
              Bảng xếp hạng XP
            </h2>
            <div className="divide-y divide-[#101815]/8 dark:divide-white/8 text-sm">
              {leaderboard.map((m, idx) => (
                <div key={m.uid} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs w-5 text-[#4E6055] dark:text-[#A6B3AA] tabular-nums">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{m.displayName}</p>
                      <p className="text-[11px] text-[#4E6055] dark:text-[#A6B3AA]">
                        {m.level} · chuỗi {m.streakDays} ngày
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#1E5631] dark:text-[#B6F36B] tabular-nums shrink-0">
                    {m.xp.toLocaleString('vi-VN')} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
