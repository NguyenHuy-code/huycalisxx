import { FormEvent, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import { ProgressEntry, UserProfileState } from '../data/types';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

interface AiCoachPanelProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfileState;
  latestProgress?: ProgressEntry;
}

const QUICK_PROMPTS = [
  'Lên lịch Pull Up giúp mình từ 5 lên 10 cái',
  'Mình mới tập 2 tuần, nên tập 3 buổi/tuần thế nào?',
  'Cần chuẩn bị gì trước khi tập Muscle Up?',
];

export function AiCoachPanel({ open, onClose, profile, latestProgress }: AiCoachPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Chào bạn! Mình là AI Calisthenics Coach của HUY CALISXX. Hãy hỏi mình về lịch tập, kỹ thuật Pull Up, Handstand, Muscle Up, cách khởi động hoặc dinh dưỡng.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError(null);
    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6),
          profile: {
            level: profile.level,
            goal: profile.goal,
            weightKg: profile.weightKg,
            heightCm: profile.heightCm,
            maxPullUp: latestProgress?.maxPullUp,
            maxPushUp: latestProgress?.maxPushUp,
            maxDip: latestProgress?.maxDip,
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Không thể kết nối AI Coach lúc này.');
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      }
    } catch {
      setError('Lỗi mạng khi gửi câu hỏi tới máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-label="AI Calisthenics Coach"
    >
      <div className="w-full max-w-md h-full flex flex-col bg-white dark:bg-[#141D19] text-[#101815] dark:text-white border-l border-[#101815]/10 dark:border-white/10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#101815]/10 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#B6F36B] text-[#101815] flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold leading-none">AI Calisthenics Coach</h2>
              <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA] mt-0.5">Tư vấn theo hồ sơ & mục tiêu cá nhân</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng AI Coach"
            className="p-2 rounded-lg text-[#4E6055] dark:text-[#A6B3AA] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-[#B6F36B] text-[#101815] font-medium'
                    : 'bg-[#E9EFEA] dark:bg-[#1B2621] text-[#101815] dark:text-white/95 border border-[#101815]/5 dark:border-white/8'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-xs text-[#4E6055] dark:text-[#A6B3AA] px-1">
              AI Coach đang soạn giáo án...
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300 text-xs px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div className="pt-2 space-y-2">
            <p className="text-xs text-[#4E6055] dark:text-[#A6B3AA]">Gợi ý câu hỏi nhanh:</p>
            <div className="flex flex-col gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  disabled={loading}
                  className="text-left text-xs px-3 py-2 rounded-lg border border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B] text-[#101815] dark:text-white/90 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 border-t border-[#101815]/10 dark:border-white/10 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi về kỹ thuật, lịch tập..."
            aria-label="Nhập câu hỏi cho AI Coach"
            className="flex-1 rounded-lg px-3.5 py-2.5 text-sm bg-[#F4F7F5] dark:bg-[#101815] border border-[#101815]/15 dark:border-white/15 focus:outline-none focus:border-[#B6F36B]"
          />
          <button
            type="submit"
            disabled={loading || input.trim().length < 2}
            aria-label="Gửi câu hỏi"
            className="px-4 py-2.5 rounded-lg bg-[#B6F36B] text-[#101815] font-semibold hover:bg-[#a5e658] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
