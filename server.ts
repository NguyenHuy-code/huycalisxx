import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

const CoachRequestSchema = z.object({
  message: z.string().min(2).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(1600),
      }),
    )
    .max(12)
    .optional(),
  profile: z
    .object({
      level: z.string().max(40).optional(),
      goal: z.string().max(160).optional(),
      weightKg: z.number().min(25).max(250).optional(),
      heightCm: z.number().min(100).max(250).optional(),
      maxPullUp: z.number().min(0).max(200).optional(),
      maxPushUp: z.number().min(0).max(500).optional(),
      maxDip: z.number().min(0).max(300).optional(),
    })
    .optional(),
});

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'HUY CALISXX' });
});

app.post('/api/coach', async (req, res) => {
  const parsed = CoachRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Dữ liệu câu hỏi không hợp lệ. Vui lòng nhập từ 2 đến 1200 ký tự.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Trợ lý AI Coach chưa có khóa API được cấu hình trong Settings > Secrets.',
    });
    return;
  }

  const { message, history = [], profile } = parsed.data;
  const profileContext = profile
    ? `Hồ sơ người tập hiện tại: Trình độ=${profile.level ?? 'Chưa rõ'}, Mục tiêu=${profile.goal ?? 'Chưa rõ'}, Cân nặng=${profile.weightKg ?? '?'}kg, Chiều cao=${profile.heightCm ?? '?'}cm, Max Pull Up=${profile.maxPullUp ?? '?'}, Max Push Up=${profile.maxPushUp ?? '?'}, Max Dips=${profile.maxDip ?? '?'}.`
    : 'Người tập chưa cập nhật đầy đủ chỉ số hồ sơ.';

  const systemInstruction = `Bạn là HLV Calisthenics chuyên nghiệp của nền tảng HUY CALISXX (slogan: Master Your Body – Master Your Strength).
Nhiệm vụ:
- Tư vấn trực tiếp, rõ ràng, thực tế bằng tiếng Việt.
- Đề xuất lộ trình, số hiệp (sets), số lần (reps), thời gian nghỉ, kỹ thuật chuẩn và lưu ý an toàn khớp vai/cổ tay/khuỷu tay.
- Khi người tập hỏi về kỹ năng (Muscle Up, Front Lever, Back Lever, Handstand, Planche, L-Sit, Human Flag, One Arm Pull Up), hãy chia rõ từng bước progression và điều kiện tiên quyết.
- Không đưa ra chẩn đoán y tế thay thế bác sĩ/chuyên gia vật lý trị liệu.
- Trình bày ngắn gọn, có cấu trúc gạch đầu dòng dễ đọc (khoảng 120–260 từ).
${profileContext}`;

  const inputBlocks = [
    ...history.map((turn) => ({
      type: turn.role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text: turn.text }],
    })),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: message }],
    },
  ];

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputBlocks,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'AI Coach chưa trả về nội dung. Vui lòng thử hỏi lại.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    console.error('Gemini Coach API error:', err);
    const msg = err instanceof Error ? err.message : 'Lỗi kết nối máy chủ AI.';
    res.status(502).json({
      error: `Không thể nhận phản hồi từ AI Coach: ${msg}`,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HUY CALISXX server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
