import { useMemo, useState } from 'react';
import { KNOWLEDGE_ARTICLES } from '../data/content';
import { CatalogCustomItem, KnowledgeArticle } from '../data/types';
import { SafeImage } from '../components/SafeImage';

interface KnowledgePageProps {
  customArticles: CatalogCustomItem[];
}

const CATEGORIES: Array<'Tất cả' | KnowledgeArticle['category']> = [
  'Tất cả',
  'Giới thiệu',
  'Cơ bản',
  'Kỹ thuật',
  'Giải phẫu',
  'Phục hồi',
  'An toàn',
  'Nâng cao',
];

export function KnowledgePage({ customArticles }: KnowledgePageProps) {
  const [category, setCategory] = useState<'Tất cả' | KnowledgeArticle['category']>('Tất cả');
  const [selectedId, setSelectedId] = useState<string>(KNOWLEDGE_ARTICLES[0].id);

  const allArticles = useMemo<KnowledgeArticle[]>(() => {
    const extras: KnowledgeArticle[] = customArticles.map((c) => ({
      id: `custom-art-${c.id}`,
      title: c.title,
      category: (CATEGORIES.includes(c.category as KnowledgeArticle['category']) && c.category !== 'Tất cả'
        ? c.category
        : 'Cơ bản') as KnowledgeArticle['category'],
      readTime: '4 phút đọc',
      summary: c.summary,
      keyPoints: [c.summary],
      safetyNote: 'Luôn khởi động kỹ trước khi áp dụng kỹ thuật mới.',
      body: [c.summary],
    }));
    return [...KNOWLEDGE_ARTICLES, ...extras];
  }, [customArticles]);

  const filtered = useMemo(() => {
    if (category === 'Tất cả') return allArticles;
    return allArticles.filter((a) => a.category === category);
  }, [allArticles, category]);

  const selected = allArticles.find((a) => a.id === selectedId) || filtered[0] || allArticles[0];

  return (
    <div className="space-y-8 pb-16">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">Kiến thức Calisthenics</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold">
          Lý thuyết nền tảng, giải phẫu và phòng tránh chấn thương
        </h1>
        <p className="text-sm text-[#4E6055] dark:text-[#A6B3AA] max-w-2xl">
          Hiểu rõ nguyên lý tăng tiến quá tải, khởi động đúng cách và chiến lược phục hồi để tập luyện bền vững lâu dài.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-[#B6F36B] text-[#101815]'
                : 'bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10 text-[#4E6055] dark:text-[#A6B3AA] hover:text-[#101815] dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {filtered.map((article) => {
            const active = article.id === selected.id;
            return (
              <button
                key={article.id}
                type="button"
                onClick={() => setSelectedId(article.id)}
                className={`w-full text-left rounded-xl p-5 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#20392C] text-white border-[#B6F36B]'
                    : 'bg-white dark:bg-[#1B2621] border-[#101815]/10 dark:border-white/10 hover:border-[#B6F36B]/60'
                }`}
              >
                <p className={`text-xs ${active ? 'text-[#B6F36B]' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                  {article.category} · {article.readTime}
                </p>
                <h3 className="font-display text-xl font-bold mt-1">{article.title}</h3>
                <p className={`text-xs mt-1.5 leading-relaxed line-clamp-2 ${active ? 'text-white/80' : 'text-[#4E6055] dark:text-[#A6B3AA]'}`}>
                  {article.summary}
                </p>
              </button>
            );
          })}
        </div>

        <article className="lg:col-span-7 rounded-2xl overflow-hidden bg-white dark:bg-[#1B2621] border border-[#101815]/10 dark:border-white/10">
          {selected.image && (
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#101815]">
              <SafeImage
                src={selected.image}
                alt={selected.title}
                fallbackTitle={selected.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#2E6B12] dark:text-[#B6F36B]">
                {selected.category} · {selected.readTime}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1 leading-tight">
                {selected.title}
              </h2>
              <p className="text-sm sm:text-base text-[#4E6055] dark:text-[#A6B3AA] mt-2 leading-relaxed">
                {selected.summary}
              </p>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[#101815]/90 dark:text-white/90">
              {selected.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-[#101815]/10 dark:border-white/10 pt-5">
              <h3 className="font-display text-xl font-bold">Điểm chính cần nhớ</h3>
              <ul className="space-y-2 text-sm text-[#101815]/90 dark:text-white/90">
                {selected.keyPoints.map((pt, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="text-[#1E5631] dark:text-[#B6F36B] font-mono text-xs mt-0.5">0{i + 1}</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg bg-[#EEF3EF] dark:bg-[#101815] p-4 text-xs leading-relaxed text-[#4E6055] dark:text-[#A6B3AA]">
              <span className="font-semibold text-[#101815] dark:text-white">Lưu ý an toàn: </span>
              {selected.safetyNote}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
