import {
  AchievementBadge,
  CalisthenicsSkill,
  ChallengeItem,
  CommunityPostItem,
  GENERATED_IMAGES,
  KnowledgeArticle,
  LeaderboardMember,
  ProgressEntry,
  TrainingProgram,
  WeeklyWorkoutDay,
} from './types';

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'what-is-calisthenics',
    title: 'Calisthenics dành cho người mới bắt đầu',
    category: 'Giới thiệu',
    readTime: '5 phút đọc',
    summary: 'Hiểu đúng về thể hình trọng lượng cơ thể, lợi ích thực tế và cách xây nền móng vững chắc trong 30 ngày đầu tiên.',
    keyPoints: [
      'Không cần tạ nặng vẫn tăng cơ và sức mạnh tối ưu nhờ kiểm soát đòn bẩy.',
      'Tập trung làm chủ các động tác cơ bản: Push Up, Row, Squat, Plank trước khi thử kỹ năng.',
      'Tần suất lý tưởng cho người mới: 3 buổi toàn thân mỗi tuần, nghỉ xen kẽ.',
    ],
    safetyNote: 'Ưu tiên kỹ thuật sạch hơn số lần lặp. Dừng lại nếu có cảm giác đau nhói ở khớp.',
    image: GENERATED_IMAGES.heroMuscleUp,
    body: [
      'Calisthenics là phương pháp rèn luyện sức mạnh, độ dẻo dai và khả năng kiểm soát cơ thể dựa trên chính trọng lượng của bạn. Khác với các máy tập cô lập ở phòng gym, mỗi bài Calisthenics kích hoạt đồng thời nhiều nhóm cơ phối hợp cùng hệ thần kinh trung ương.',
      'Sự khác biệt lớn nhất giữa người tiến bộ nhanh và người chững lại nằm ở tính nhất quán và chất lượng chuyển động. Trong 4–8 tuần đầu, hãy coi mỗi rep chuẩn là một viên gạch xây dựng sức mạnh gân khớp.',
    ],
  },
  {
    id: 'ten-principles',
    title: '10 nguyên tắc cốt lõi khi tập Calisthenics',
    category: 'Cơ bản',
    readTime: '6 phút đọc',
    summary: 'Từ nguyên lý tăng tiến quá tải (Progressive Overload) đến kiểm soát xương bả vai và ghi chép nhật ký tập luyện.',
    keyPoints: [
      'Nguyên tắc 1–3: Biên độ đầy đủ (Full ROM), siết core, kiểm soát pha hạ xuống (eccentric).',
      'Nguyên tắc 4–6: Tăng tiến từng bước qua đòn bẩy, nghỉ đủ giữa hiệp sức mạnh (2–3 phút).',
      'Nguyên tắc 7–10: Ghi log buổi tập, ngủ 7–8 tiếng, khởi động kỹ cổ tay và vai.',
    ],
    safetyNote: 'Đừng nóng vội nhảy cóc cấp độ kỹ năng khi khớp chưa thích nghi.',
    image: GENERATED_IMAGES.skillPlanche,
    body: [
      'Để cơ thể mạnh hơn mà không cần thêm bánh tạ, bạn phải thay đổi góc độ, đòn bẩy, thời gian chịu áp lực (TUT) hoặc thực hiện biến thể đơn phương (Archer, Pistol Squat).',
      'Kiểm soát xương bả vai (Scapular Control) là bí mật đằng sau mọi kỹ năng nâng cao như Pull Up sạch, Front Lever, Handstand hay Planche.',
    ],
  },
  {
    id: 'build-muscle-strength',
    title: 'Cách xây dựng sức mạnh và cơ bắp với trọng lượng cơ thể',
    category: 'Giải phẫu',
    readTime: '7 phút đọc',
    summary: 'Khoa học đằng sau kích thích phì đại cơ (hypertrophy) và cách kết hợp khoảng reps 5–8 cùng 10–15 hiệu quả.',
    keyPoints: [
      'Bài sức mạnh chính (Pull Up, Dips, HSPU progression): 4 hiệp × 5–8 reps.',
      'Bài phát triển cơ (Row, Push Up, Bulgarian Split Squat): 3 hiệp × 10–15 reps.',
      'Tiến đến gần ngưỡng thất bại (còn dư 1–2 reps kỹ thuật sạch) để kích thích cơ.',
    ],
    safetyNote: 'Cơ bắp chỉ thực sự phát triển khi nghỉ ngơi và nạp đủ protein (1,6–2,2g/kg cân nặng).',
    image: GENERATED_IMAGES.skillFrontLever,
    body: [
      'Nhiều người nhầm tưởng Calisthenics chỉ giúp săn chắc. Thực tế, áp lực cơ học từ các bài kéo xà, đẩy xà kép, Pistol Squat hay Planche hoàn toàn đủ tạo ra kích thích tăng cơ rõ rệt.',
      'Kết hợp nhóm cơ chính (Agonist) và đối kháng (Antagonist) như Kéo + Đẩy giúp cơ thể phát triển cân đối, giảm rủi ro chấn thương vai.',
    ],
  },
  {
    id: 'increase-pull-ups',
    title: 'Chiến lược tăng số lần Pull Up nhanh và an toàn',
    category: 'Kỹ thuật',
    readTime: '5 phút đọc',
    summary: 'Lộ trình từ 0 cái đầu tiên đến 10–15 Pull Up chuẩn form bằng phương pháp Negative, Isometric và Volume.',
    keyPoints: [
      '0 Pull Up: Tập Scapular Pull Up, Australian Row và hạ người chậm 4–5 giây (Negative).',
      '1–5 Pull Up: Phương pháp Grease the Groove hoặc 5 hiệp × 2–3 reps nghỉ dài.',
      '5–12 Pull Up: Phối hợp Chest-to-Bar, Pause Pull Up và Chin Up.',
    ],
    safetyNote: 'Tránh tập đến kiệt sức hoàn toàn ở mọi hiệp để giữ hệ thần kinh sung sức.',
    body: [
      'Pull Up phụ thuộc mạnh vào sức mạnh cơ xô (Latissimus Dorsi), lực nắm và khả năng siết core. Chỉ cần ngừng đung đưa và giữ thẳng chân slightly ahead (hollow body), hiệu quả kéo sẽ tăng rõ rệt ngay lập tức.',
    ],
  },
  {
    id: 'home-training-guide',
    title: 'Cách tập Calisthenics hiệu quả ngay tại nhà',
    category: 'Cơ bản',
    readTime: '4 phút đọc',
    summary: 'Tối ưu không gian nhỏ với xà gắn cửa, parallettes gỗ hoặc chỉ với mặt sàn và ghế chắc chắn.',
    keyPoints: [
      'Ưu tiên lịch tập 4 ngày Upper/Lower hoặc 3 ngày Full Body linh hoạt.',
      'Dùng balo sách/chai nước để tạo tải trọng phụ cho Squat hoặc Push Up khi cần.',
      'Thiết lập khung giờ cố định giúp hình thành thói quen dài hạn.',
    ],
    safetyNote: 'Luôn kiểm tra độ chắc chắn của xà gắn cửa và mặt ghế trước khi tập.',
    body: [
      'Không gian không bao giờ là rào cản với Calisthenics. Chỉ cần 2m² mặt sàn, bạn đã có thể thực hiện hơn 20 bài đẩy, vai, bụng và chân hiệu quả.',
    ],
  },
  {
    id: 'common-mistakes',
    title: 'Những sai lầm phổ biến khiến người tập dễ chấn thương',
    category: 'An toàn',
    readTime: '5 phút đọc',
    summary: 'Nhận diện 6 lỗi kinh điển: bỏ khởi động, võng lưng, rụt vai, tập chân qua loa và bỏ qua ngày nghỉ.',
    keyPoints: [
      'Lao thẳng vào Planche/Muscle Up khi gân khuỷu tay và cổ tay chưa được chuẩn bị.',
      'Tập quá nhiều bài đẩy (Push) nhưng thiếu bài kéo (Pull), gây gù vai.',
      'Ăn thiếu nước, thiếu đạm và ngủ dưới 6 tiếng làm giảm tốc độ phục hồi.',
    ],
    safetyNote: 'Tỷ lệ Pull : Push nên đạt tối thiểu 1:1 hoặc 1,5:1 để bảo vệ khớp vai lâu dài.',
    body: [
      'Phần lớn chấn thương cổ tay và viêm gân khuỷu tay (tendonitis) trong Calisthenics không đến từ 1 buổi tập sai, mà tích tụ từ việc tăng khối lượng quá nhanh mà thiếu phục hồi.',
    ],
  },
  {
    id: 'warmup-protocol',
    title: 'Quy trình khởi động 10 phút trước mỗi buổi tập',
    category: 'An toàn',
    readTime: '4 phút đọc',
    summary: 'Bài khởi động toàn diện cho cổ tay, xoay khớp vai, kích hoạt xương bả vai và làm nóng core.',
    keyPoints: [
      '3 phút nâng nhịp tim nhẹ: Jumping Jack, High Knees.',
      '4 phút xoay linh hoạt: Cổ tay 4 hướng, xoay vai với dây kháng lực/gậy.',
      '3 phút kích hoạt đặc hiệu: Scapular Push Up, Scapular Pull Up, Hollow Hold nhẹ.',
    ],
    safetyNote: 'Giãn cơ động (Dynamic Stretch) trước khi tập; giãn cơ tĩnh (Static) để sau buổi tập.',
    body: [
      'Khởi động đúng không làm bạn mệt đi mà giúp tăng biên độ chuyển động, tiết dịch khớp và cải thiện khả năng phát lực lên 10–15% trong buổi chính.',
    ],
  },
  {
    id: 'recovery-protocol',
    title: 'Phục hồi cơ bắp và phòng ngừa quá tải',
    category: 'Phục hồi',
    readTime: '5 phút đọc',
    summary: 'Cách sắp xếp tuần giảm tải (Deload Week), giãn cơ sau tập và tối ưu giấc ngủ sâu cho vận động viên.',
    keyPoints: [
      'Mỗi 6–8 tuần tập nặng, hãy giảm 40–50% khối lượng trong 1 tuần (Deload).',
      'Giấc ngủ 7–9 tiếng mỗi đêm quyết định tốc độ tái tạo sợi cơ và gân.',
      'Dành 10 phút mobility cho hông, ngực và cổ tay vào các ngày nghỉ.',
    ],
    safetyNote: 'Cảm giác đau nhức cơ nhẹ (DOMS) là bình thường; đau nhói khớp kéo dài cần nghỉ tập và tham khảo chuyên gia.',
    image: GENERATED_IMAGES.nutritionMealPrep,
    body: [
      'Tập luyện tạo ra tín hiệu thích nghi, còn phục hồi mới là lúc cơ thể mạnh lên thực sự. Đừng đánh giá thấp những ngày nghỉ chủ động (Active Recovery).',
    ],
  },
];

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  {
    id: 'prog-beginner',
    levelCode: 'Beginner',
    title: 'Level 1 – Beginner (Người mới)',
    subtitle: 'Xây dựng nền móng sức mạnh toàn thân và kiểm soát trọng lượng cơ thể.',
    durationWeeks: 8,
    sessionsPerWeek: 3,
    sessionMinutes: 45,
    goals: [
      'Làm quen với trọng lượng cơ thể và chuẩn kỹ thuật.',
      'Phát triển sức mạnh cơ bản ở ngực, lưng, chân và core.',
      'Đạt 15 Push Up chuẩn và 5 Pull Up đầu tiên.',
    ],
    graduationCriteria: '15 Push Up · 12 Australian Pull Up · 20 Squat · 60s Plank sạch form.',
    schedule: [
      {
        day: 'Thứ 2',
        focus: 'Full Body A – Nền tảng',
        exercises: [
          { name: 'Incline / Knee Push Up', sets: 3, reps: '8–12', restSec: 60 },
          { name: 'Australian Pull Up', sets: 3, reps: '8–12', restSec: 75 },
          { name: 'Bodyweight Squat', sets: 3, reps: '15', restSec: 60 },
          { name: 'Plank', sets: 3, reps: '40s', restSec: 45 },
        ],
      },
      {
        day: 'Thứ 4',
        focus: 'Full Body B – Kiểm soát',
        exercises: [
          { name: 'Push Up', sets: 3, reps: '6–10', restSec: 75 },
          { name: 'Dead Hang & Active Hang', sets: 3, reps: '30s', restSec: 60 },
          { name: 'Lunges', sets: 3, reps: '10/chân', restSec: 60 },
          { name: 'Glute Bridge', sets: 3, reps: '15', restSec: 45 },
        ],
      },
      {
        day: 'Thứ 6',
        focus: 'Full Body C – Sức bền',
        exercises: [
          { name: 'Wide Push Up', sets: 3, reps: '8–10', restSec: 60 },
          { name: 'Australian Pull Up', sets: 4, reps: '10', restSec: 60 },
          { name: 'Bodyweight Squat', sets: 3, reps: '20', restSec: 60 },
          { name: 'Hanging Knee Raises', sets: 3, reps: '10', restSec: 60 },
        ],
      },
    ],
  },
  {
    id: 'prog-intermediate',
    levelCode: 'Intermediate',
    title: 'Level 2 – Intermediate (Trung cấp)',
    subtitle: 'Tăng sức mạnh kéo/đẩy và mở rộng nền tảng hướng tới kỹ năng.',
    durationWeeks: 10,
    sessionsPerWeek: 4,
    sessionMinutes: 60,
    goals: [
      'Tăng số lần lặp Pull Up, Dips, Push Up vượt trội.',
      'Phát triển cơ toàn thân cân đối theo chia lịch Upper/Lower.',
      'Chuẩn bị nền lực cho Muscle Up và Handstand.',
    ],
    graduationCriteria: '10 Pull Up · 15 Dips · 25 Push Up · 15s L-Sit · 30s Wall Handstand.',
    schedule: [
      {
        day: 'Thứ 2',
        focus: 'Push – Ngực, vai, tay sau',
        exercises: [
          { name: 'Parallel Bar Dips', sets: 4, reps: '8–12', restSec: 90 },
          { name: 'Pike Push Up', sets: 4, reps: '8–10', restSec: 90 },
          { name: 'Diamond Push Up', sets: 3, reps: '10–12', restSec: 75 },
          { name: 'Push Up', sets: 2, reps: 'Max sạch', restSec: 90 },
        ],
      },
      {
        day: 'Thứ 3',
        focus: 'Pull – Lưng, tay trước',
        exercises: [
          { name: 'Pull Up', sets: 4, reps: '6–10', restSec: 120 },
          { name: 'Chin Up', sets: 3, reps: '8–10', restSec: 90 },
          { name: 'Australian Pull Up', sets: 3, reps: '12–15', restSec: 60 },
          { name: 'Dead Hang & Active Hang', sets: 3, reps: '45s', restSec: 60 },
        ],
      },
      {
        day: 'Thứ 5',
        focus: 'Legs & Core',
        exercises: [
          { name: 'Bulgarian Split Squat', sets: 4, reps: '10/chân', restSec: 90 },
          { name: 'Jump Squat', sets: 3, reps: '10', restSec: 75 },
          { name: 'Hanging Leg Raises', sets: 4, reps: '10–12', restSec: 75 },
          { name: 'L-Sit Hold', sets: 3, reps: '15s', restSec: 75 },
        ],
      },
      {
        day: 'Thứ 6',
        focus: 'Upper Body & Skill nền',
        exercises: [
          { name: 'Wall Handstand Hold', sets: 4, reps: '30s', restSec: 90 },
          { name: 'Pull Up', sets: 3, reps: '6–8', restSec: 90 },
          { name: 'Decline Push Up', sets: 3, reps: '12', restSec: 60 },
          { name: 'Hollow Body Hold', sets: 3, reps: '35s', restSec: 60 },
        ],
      },
    ],
  },
  {
    id: 'prog-advanced',
    levelCode: 'Advanced',
    title: 'Level 3 – Advanced (Nâng cao)',
    subtitle: 'Chinh phục Muscle Up, Handstand Push Up, Front Lever & Planche progression.',
    durationWeeks: 12,
    sessionsPerWeek: 5,
    sessionMinutes: 75,
    goals: [
      'Phát triển sức mạnh bùng nổ và sức mạnh tĩnh (isometric).',
      'Mở khóa Muscle Up sạch và Handstand cân bằng.',
      'Chinh phục Advanced Tuck Front Lever và Tuck Planche.',
    ],
    graduationCriteria: '3 Strict Muscle Up · 5 HSPU · 15s Adv Tuck Front Lever · 15s Tuck Planche.',
    schedule: [
      {
        day: 'Thứ 2',
        focus: 'Skill – Muscle Up & Pull Power',
        exercises: [
          { name: 'Muscle Up Progression', sets: 5, reps: '3–5', restSec: 150 },
          { name: 'Archer Pull Up', sets: 4, reps: '5/bên', restSec: 120 },
          { name: 'Straight Bar Dips', sets: 4, reps: '10', restSec: 90 },
        ],
      },
      {
        day: 'Thứ 3',
        focus: 'Skill – Planche & HSPU',
        exercises: [
          { name: 'Planche Lean', sets: 5, reps: '15–20s', restSec: 120 },
          { name: 'Handstand Push Up', sets: 4, reps: '4–6', restSec: 150 },
          { name: 'Archer Push Up', sets: 3, reps: '6/bên', restSec: 90 },
        ],
      },
      {
        day: 'Thứ 4',
        focus: 'Legs & Dragon Flag',
        exercises: [
          { name: 'Pistol Squat', sets: 4, reps: '6/chân', restSec: 120 },
          { name: 'Dragon Flag', sets: 4, reps: '5', restSec: 120 },
          { name: 'Single-Leg Calf Raises', sets: 3, reps: '20/bên', restSec: 45 },
        ],
      },
      {
        day: 'Thứ 6',
        focus: 'Front Lever & Straight Arm',
        exercises: [
          { name: 'Front Lever Tuck Hold', sets: 5, reps: '12–15s', restSec: 120 },
          { name: 'Wide Grip Pull Up', sets: 4, reps: '8', restSec: 120 },
          { name: 'Hanging Leg Raises', sets: 4, reps: '12', restSec: 75 },
        ],
      },
      {
        day: 'Thứ 7',
        focus: 'Handstand Balance & Mobility',
        exercises: [
          { name: 'Wall Handstand Hold', sets: 6, reps: '30–45s', restSec: 90 },
          { name: 'L-Sit Hold', sets: 4, reps: '20s', restSec: 75 },
        ],
      },
    ],
  },
  {
    id: 'prog-elite',
    levelCode: 'Elite',
    title: 'Level 4 – Elite (Chuyên sâu)',
    subtitle: 'Chương trình tối đa sức mạnh tĩnh và chuyển động đẳng cấp thi đấu.',
    durationWeeks: 16,
    sessionsPerWeek: 5,
    sessionMinutes: 90,
    goals: [
      'Hướng tới Full Planche và Full Front Lever chuẩn đường thẳng.',
      'Chinh phục One Arm Pull Up và Planche Push Up.',
      'Hoàn thiện sức bền gân khớp ở cường độ cực cao.',
    ],
    graduationCriteria: 'Full Planche 5s · Full Front Lever 8s · 1 One Arm Pull Up sạch.',
    schedule: [
      {
        day: 'Thứ 2',
        focus: 'Full Planche Specialization',
        exercises: [
          { name: 'Straddle / Full Planche Hold', sets: 6, reps: '6–10s', restSec: 180 },
          { name: 'Planche Push Up Negatives', sets: 4, reps: '3–4', restSec: 150 },
          { name: 'Elevated Pike Push Up', sets: 3, reps: '8', restSec: 90 },
        ],
      },
      {
        day: 'Thứ 3',
        focus: 'Front Lever & One Arm Pull Up',
        exercises: [
          { name: 'One Arm Pull Up Progression', sets: 5, reps: '2–3/bên', restSec: 180 },
          { name: 'Full Front Lever Hold', sets: 5, reps: '6–10s', restSec: 150 },
          { name: 'Front Lever Raises', sets: 3, reps: '4', restSec: 120 },
        ],
      },
      {
        day: 'Thứ 5',
        focus: 'Cross & Straight-Arm Conditioning',
        exercises: [
          { name: 'Victorian Cross Progression', sets: 5, reps: '8s', restSec: 180 },
          { name: 'Dragon Flag', sets: 4, reps: '6', restSec: 120 },
          { name: 'Pistol Squat (có tạ nhẹ)', sets: 4, reps: '6/chân', restSec: 120 },
        ],
      },
    ],
  },
];

export const SKILLS: CalisthenicsSkill[] = [
  {
    id: 'crow-pose',
    name: 'Crow Pose',
    difficulty: 'Cơ bản',
    category: 'Cân bằng',
    summary: 'Bước khởi đầu để làm quen với cảm giác chịu lực trên bàn tay và phân bổ trọng tâm cổ tay.',
    animationType: 'planche',
    primaryMuscles: ['delts', 'forearms'],
    secondaryMuscles: ['abs', 'triceps'],
    steps: [
      { id: 'cp-1', name: 'Frog Stand chuẩn bị', target: '3 × 20s', cue: 'Gối tựa lên mặt sau cánh tay, giữ mắt nhìn trước.' },
      { id: 'cp-2', name: 'Nghiêng trọng tâm (Rocking)', target: '3 × 10 lần', cue: 'Nhẹ nhàng đổ vai qua mũi ngón tay để cảm nhận lực phanh.' },
      { id: 'cp-3', name: 'Crow Pose giữ tĩnh', target: '4 × 30s', cue: 'Nâng mũi chân khỏi sàn, siết bụng tròn lưng trên.' },
      { id: 'cp-4', name: 'Straight Arm Crow', target: '3 × 15s', cue: 'Duỗi thẳng khuỷu tay để chuyển tiếp sang Tuck Planche.' },
    ],
  },
  {
    id: 'handstand',
    name: 'Handstand',
    difficulty: 'Trung bình',
    category: 'Cân bằng',
    summary: 'Nghệ thuật giữ thăng bằng ngược trên một đường thẳng bằng vai, core và áp lực đầu ngón tay.',
    image: GENERATED_IMAGES.skillHandstand,
    animationType: 'handstand',
    primaryMuscles: ['delts', 'traps'],
    secondaryMuscles: ['abs', 'forearms', 'triceps'],
    steps: [
      { id: 'hs-1', name: 'Wrist Mobility & Hollow Floor', target: '3 × 45s', cue: 'Khởi động cổ tay kỹ và nắm cảm giác cuộn hông.' },
      { id: 'hs-2', name: 'Chest-to-Wall Handstand', target: '4 × 30–45s', cue: 'Đẩy cao vai sát tai, giữ bụng và chân khép thẳng.' },
      { id: 'hs-3', name: 'Toe Pulls & Heel Pulls', target: '3 × 8 lần', cue: 'Học cách hãm thăng bằng bằng ngón tay khi rời tường.' },
      { id: 'hs-4', name: 'Freestanding Handstand', target: '10–30s', cue: 'Kiểm soát vi chỉnh nhỏ từ cổ tay thay vì bẻ hông.' },
    ],
  },
  {
    id: 'l-sit',
    name: 'L-Sit',
    difficulty: 'Trung bình',
    category: 'Core',
    summary: 'Kỹ năng nén bụng (compression) kết hợp lực đẩy hạ xương bả vai (scapular depression).',
    animationType: 'l_sit',
    primaryMuscles: ['abs', 'quads'],
    secondaryMuscles: ['triceps', 'delts', 'forearms'],
    steps: [
      { id: 'ls-1', name: 'Support Hold trên Parallettes', target: '4 × 30s', cue: 'Nhấn vai xuống xa tai, khóa thẳng khuỷu.' },
      { id: 'ls-2', name: 'Tuck L-Sit', target: '4 × 20s', cue: 'Kéo gối cao sát ngực, giữ lưng thẳng.' },
      { id: 'ls-3', name: 'One-Leg Extended L-Sit', target: '3 × 15s/chân', cue: 'Duỗi thẳng từng chân một, tránh để hông rớt.' },
      { id: 'ls-4', name: 'Full L-Sit', target: '4 × 20–30s', cue: 'Hai chân duỗi song song sàn, siết đùi trước và mũi chân.' },
    ],
  },
  {
    id: 'muscle-up',
    name: 'Muscle Up',
    difficulty: 'Trung bình - Khó',
    category: 'Kéo',
    summary: 'Kết hợp sức kéo bùng nổ (High Pull) với pha chuyển tiếp mượt lên Straight Bar Dip.',
    image: GENERATED_IMAGES.heroMuscleUp,
    animationType: 'pull_up',
    primaryMuscles: ['lats', 'chest'],
    secondaryMuscles: ['triceps', 'biceps', 'forearms', 'abs'],
    steps: [
      { id: 'mu-1', name: 'Scapular Pull Up', target: '3 × 12 lần', cue: 'Tập kiểm soát xương bả vai.' },
      { id: 'mu-2', name: 'Strict Pull Up', target: '4 × 10 lần', cue: 'Phát triển sức kéo chuẩn sạch.' },
      { id: 'mu-3', name: 'Chest To Bar Pull Up', target: '4 × 8 lần', cue: 'Tăng sức kéo lên cao ngang ngực.' },
      { id: 'mu-4', name: 'Explosive Pull Up', target: '5 × 4 lần', cue: 'Phát triển sức mạnh bùng nổ đưa xà về bụng dưới.' },
      { id: 'mu-5', name: 'Band Assisted Muscle Up', target: '4 × 5 lần', cue: 'Làm quen chuyển động chuyển tiếp cổ tay qua xà.' },
      { id: 'mu-6', name: 'Strict Bar Muscle Up', target: '3 × 3 lần', cue: 'Hoàn thiện kỹ năng mượt mà, không vung chân.' },
    ],
  },
  {
    id: 'back-lever',
    name: 'Back Lever',
    difficulty: 'Khó',
    category: 'Đẩy',
    summary: 'Tư thế nằm sấp ngang trời đòi hỏi sức bền vai trước, ngực và gân tay trước vượt trội.',
    animationType: 'front_lever',
    primaryMuscles: ['delts', 'chest', 'biceps'],
    secondaryMuscles: ['lowerBack', 'abs', 'forearms'],
    steps: [
      { id: 'bl-1', name: 'German Hang (Skin the Cat)', target: '3 × 15s', cue: 'Làm quen độ giãn khớp vai phía sau từ từ.' },
      { id: 'bl-2', name: 'Tuck Back Lever', target: '4 × 15s', cue: 'Co gối, lưng ngang song song mặt sàn.' },
      { id: 'bl-3', name: 'Straddle Back Lever', target: '4 × 10s', cue: 'Mở rộng hai chân để giảm mô-men đòn bẩy.' },
      { id: 'bl-4', name: 'Full Back Lever', target: '4 × 8–12s', cue: 'Duỗi thẳng khép chân, siết mông và bụng giữ đường thẳng.' },
    ],
  },
  {
    id: 'front-lever',
    name: 'Front Lever',
    difficulty: 'Khó',
    category: 'Kéo',
    summary: 'Biểu tượng sức mạnh lưng xô và core thẳng tay nằm ngửa song song với mặt đất.',
    image: GENERATED_IMAGES.skillFrontLever,
    animationType: 'front_lever',
    primaryMuscles: ['lats', 'abs'],
    secondaryMuscles: ['lowerBack', 'forearms', 'triceps'],
    steps: [
      { id: 'fl-1', name: 'Tuck Front Lever', target: '5 × 15s', cue: 'Tay khóa thẳng, vai nhấn mạnh về hông.' },
      { id: 'fl-2', name: 'Advanced Tuck Front Lever', target: '5 × 12s', cue: 'Mở góc hông ra 90°, lưng phẳng.' },
      { id: 'fl-3', name: 'Single-Leg / Half-Lay FL', target: '4 × 10s', cue: 'Giữ hông không bị chùng xuống dưới đường vai.' },
      { id: 'fl-4', name: 'Straddle Front Lever', target: '4 × 8s', cue: 'Xoạc chân rộng, giữ siết mông hết cỡ.' },
      { id: 'fl-5', name: 'Full Front Lever', target: '4 × 6–10s', cue: 'Thẳng tắp từ vai đến mũi chân.' },
    ],
  },
  {
    id: 'human-flag',
    name: 'Human Flag',
    difficulty: 'Khó',
    category: 'Core',
    summary: 'Động tác lá cờ người thách thức cơ liên sườn, vai đẩy và lực kéo cánh tay cùng lúc.',
    animationType: 'front_lever',
    primaryMuscles: ['obliques', 'delts', 'lats'],
    secondaryMuscles: ['abs', 'forearms', 'triceps'],
    steps: [
      { id: 'hf-1', name: 'Vertical Flag Support', target: '3 × 20s/bên', cue: 'Tay dưới đẩy thẳng, tay trên kéo chắc.' },
      { id: 'hf-2', name: 'Tuck Human Flag', target: '4 × 10s/bên', cue: 'Co gối, giữ hông ngang vai.' },
      { id: 'hf-3', name: 'Straddle Human Flag', target: '4 × 8s/bên', cue: 'Mở rộng chân hình chữ V ổn định thân người.' },
      { id: 'hf-4', name: 'Full Human Flag', target: '3 × 6–10s/bên', cue: 'Duỗi thẳng khép hai chân song song mặt đất.' },
    ],
  },
  {
    id: 'planche',
    name: 'Planche',
    difficulty: 'Rất khó',
    category: 'Đẩy',
    summary: 'Đỉnh cao sức mạnh đẩy thẳng tay — giữ toàn bộ cơ thể lơ lửng song song mặt đất.',
    image: GENERATED_IMAGES.skillPlanche,
    animationType: 'planche',
    primaryMuscles: ['delts', 'forearms'],
    secondaryMuscles: ['chest', 'abs', 'biceps', 'lowerBack'],
    steps: [
      { id: 'pl-1', name: 'Planche Lean', target: '5 × 20s', cue: 'Tròn lưng trên (protraction), vai nghiêng sâu qua cổ tay.' },
      { id: 'pl-2', name: 'Tuck Planche', target: '5 × 15s', cue: 'Nhấc chân khỏi sàn, giữ lưng ngang thẳng tay.' },
      { id: 'pl-3', name: 'Advanced Tuck Planche', target: '4 × 12s', cue: 'Đẩy hông lùi về sau mở phẳng lưng.' },
      { id: 'pl-4', name: 'Straddle Planche', target: '4 × 8s', cue: 'Độ nghiêng vai sâu hơn, hông ngang vai.' },
      { id: 'pl-5', name: 'Full Planche', target: '4 × 5–8s', cue: 'Toàn thân duỗi thẳng song song mặt sàn.' },
    ],
  },
  {
    id: 'one-arm-pull-up',
    name: 'One Arm Pull Up',
    difficulty: 'Rất khó',
    category: 'Kéo',
    summary: 'Thử thách sức mạnh kéo đơn phương tối thượng bằng một cánh tay.',
    animationType: 'pull_up',
    primaryMuscles: ['lats', 'biceps'],
    secondaryMuscles: ['forearms', 'traps', 'obliques'],
    steps: [
      { id: 'oa-1', name: 'Weighted Pull Up (+40% BW)', target: '4 × 5 lần', cue: 'Xây nền sức kéo tương đối cực lớn.' },
      { id: 'oa-2', name: 'Archer Pull Up', target: '4 × 6/bên', cue: 'Chuyển tải 75% sang tay kéo chính.' },
      { id: 'oa-3', name: 'One Arm Lock-off (90° & 120°)', target: '4 × 8s/bên', cue: 'Khóa giữ tĩnh bằng 1 tay không xoay vai.' },
      { id: 'oa-4', name: 'One Arm Negative', target: '4 × 3/bên', cue: 'Hạ chậm 5 giây toàn biên độ bằng 1 tay.' },
      { id: 'oa-5', name: 'One Arm Pull Up', target: '2 × 1–2/bên', cue: 'Kéo cằm vượt xà sạch bằng 1 tay.' },
    ],
  },
];

export const HIGH_PROTEIN_FOODS = [
  { name: 'Ức gà luộc / áp chảo', serving: '100g', protein: 31, calories: 165 },
  { name: 'Trứng gà nguyên quả', serving: '2 quả', protein: 12, calories: 145 },
  { name: 'Cá hồi nướng', serving: '100g', protein: 22, calories: 208 },
  { name: 'Đậu hũ cứng / non', serving: '150g', protein: 14, calories: 130 },
  { name: 'Sữa chua Hy Lạp không đường', serving: '170g', protein: 17, calories: 100 },
  { name: 'Thịt bò nạc', serving: '100g', protein: 26, calories: 195 },
  { name: 'Tôm hấp', serving: '100g', protein: 24, calories: 99 },
  { name: 'Yến mạch nguyên cám', serving: '80g', protein: 11, calories: 300 },
];

export const DEFAULT_WEEKLY_PLAN: WeeklyWorkoutDay[] = [
  {
    dayOfWeek: 'T2',
    focus: 'Push – Ngực, vai, tay sau',
    completed: false,
    items: [
      { id: 'w-1', exerciseId: 'dips', name: 'Parallel Bar Dips', sets: 4, reps: '8–12', restSec: 90 },
      { id: 'w-2', exerciseId: 'pike-push-up', name: 'Pike Push Up', sets: 3, reps: '8–10', restSec: 75 },
      { id: 'w-3', exerciseId: 'diamond-push-up', name: 'Diamond Push Up', sets: 3, reps: '10–12', restSec: 60 },
    ],
  },
  {
    dayOfWeek: 'T3',
    focus: 'Pull – Lưng, tay trước',
    completed: false,
    items: [
      { id: 'w-4', exerciseId: 'pull-up', name: 'Pull Up', sets: 4, reps: '6–8', restSec: 120 },
      { id: 'w-5', exerciseId: 'chin-up', name: 'Chin Up', sets: 3, reps: '8–10', restSec: 90 },
      { id: 'w-6', exerciseId: 'australian-pull-up', name: 'Australian Pull Up', sets: 3, reps: '12', restSec: 60 },
    ],
  },
  {
    dayOfWeek: 'T4',
    focus: 'Legs – Chân, bụng',
    completed: false,
    items: [
      { id: 'w-7', exerciseId: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', sets: 4, reps: '10/chân', restSec: 90 },
      { id: 'w-8', exerciseId: 'squat', name: 'Bodyweight Squat', sets: 3, reps: '20', restSec: 60 },
      { id: 'w-9', exerciseId: 'hanging-knee-raises', name: 'Hanging Knee Raises', sets: 3, reps: '12', restSec: 60 },
    ],
  },
  {
    dayOfWeek: 'T5',
    focus: 'Nghỉ / Mobility',
    completed: false,
    items: [],
  },
  {
    dayOfWeek: 'T6',
    focus: 'Upper Body',
    completed: false,
    items: [
      { id: 'w-10', exerciseId: 'push-up', name: 'Push Up', sets: 3, reps: '15', restSec: 60 },
      { id: 'w-11', exerciseId: 'pull-up', name: 'Pull Up', sets: 3, reps: '6–8', restSec: 90 },
      { id: 'w-12', exerciseId: 'plank', name: 'Plank', sets: 3, reps: '60s', restSec: 45 },
    ],
  },
  {
    dayOfWeek: 'T7',
    focus: 'Skill Training',
    completed: false,
    items: [
      { id: 'w-13', exerciseId: 'wall-handstand', name: 'Wall Handstand Hold', sets: 4, reps: '30s', restSec: 90 },
      { id: 'w-14', exerciseId: 'l-sit', name: 'L-Sit Hold', sets: 4, reps: '15s', restSec: 75 },
    ],
  },
  {
    dayOfWeek: 'CN',
    focus: 'Nghỉ và phục hồi',
    completed: false,
    items: [],
  },
];

export const INITIAL_PROGRESS_SEED: ProgressEntry[] = [
  { id: 'pr-1', dateLabel: 'Tuần 1', weightKg: 69.5, chestCm: 94, waistCm: 80, armCm: 33, maxPushUp: 16, maxPullUp: 4, maxDip: 6, plankSec: 65, lSitSec: 6, handstandSec: 12 },
  { id: 'pr-2', dateLabel: 'Tuần 3', weightKg: 68.8, chestCm: 95, waistCm: 79, armCm: 33.5, maxPushUp: 22, maxPullUp: 6, maxDip: 9, plankSec: 85, lSitSec: 10, handstandSec: 20 },
  { id: 'pr-3', dateLabel: 'Tuần 5', weightKg: 68.2, chestCm: 96, waistCm: 78, armCm: 34, maxPushUp: 27, maxPullUp: 8, maxDip: 12, plankSec: 105, lSitSec: 14, handstandSec: 28 },
  { id: 'pr-4', dateLabel: 'Tuần 7', weightKg: 67.6, chestCm: 97, waistCm: 77, armCm: 34.8, maxPushUp: 32, maxPullUp: 10, maxDip: 15, plankSec: 120, lSitSec: 18, handstandSec: 38 },
];

export const CHALLENGES: ChallengeItem[] = [
  { id: 'ch-7d-pushup', title: '7 ngày Push Up', days: 7, xpReward: 150, target: '50 cái/ngày', description: 'Tích lũy tổng cộng 50 Push Up chuẩn form mỗi ngày trong 7 ngày liên tiếp.', difficulty: 'Cơ bản' },
  { id: 'ch-30d-plank', title: '30 ngày Plank', days: 30, xpReward: 300, target: '2 phút giữ tĩnh', description: 'Tăng dần từ 45 giây lên 2 phút Plank với tư thế lưng trung tính.', difficulty: 'Cơ bản' },
  { id: 'ch-30d-pullup', title: '30 ngày cải thiện Pull Up', days: 30, xpReward: 400, target: '+4 reps Max Pull Up', description: 'Thực hiện chu kỳ Negative + Strict Volume 4 buổi mỗi tuần.', difficulty: 'Trung bình' },
  { id: 'ch-100-squats', title: '100 Squats Challenge', days: 14, xpReward: 250, target: '100 reps/buổi', description: 'Chia nhỏ 4–5 hiệp Squat sâu sạch form để xây sức bền thân dưới.', difficulty: 'Trung bình' },
  { id: 'ch-30d-consistency', title: '30 ngày kỷ luật lịch tập', days: 30, xpReward: 500, target: 'Đạt 80% lịch tuần', description: 'Ghi nhận ít nhất 12 buổi tập hoàn chỉnh trong vòng 30 ngày.', difficulty: 'Nâng cao' },
];

export const ACHIEVEMENTS: AchievementBadge[] = [
  { id: 'ach-first', title: 'First Workout', condition: 'Hoàn thành buổi tập đầu tiên', xpBonus: 100 },
  { id: 'ach-7streak', title: '7-Day Streak', condition: 'Duy trì chuỗi 7 ngày tập luyện', xpBonus: 200 },
  { id: 'ach-pullup', title: 'Pull Up Master', condition: 'Đạt mốc 10 Pull Up chuẩn form', xpBonus: 300 },
  { id: 'ach-consistency', title: 'Consistency', condition: 'Hoàn thành thử thách 30 ngày', xpBonus: 400 },
  { id: 'ach-skill', title: 'Skill Unlock', condition: 'Đánh dấu hoàn tất ít nhất 4 bước kỹ năng', xpBonus: 250 },
];

export const SEED_LEADERBOARD: LeaderboardMember[] = [
  { uid: 'seed-1', displayName: 'Trần Minh Quân', level: 'Advanced', xp: 3450, streakDays: 28 },
  { uid: 'seed-2', displayName: 'Nguyễn Quốc Huy', level: 'Advanced', xp: 3120, streakDays: 21 },
  { uid: 'seed-3', displayName: 'Lê Hoàng Nam', level: 'Intermediate', xp: 2480, streakDays: 14 },
  { uid: 'seed-4', displayName: 'Phạm Gia Bảo', level: 'Intermediate', xp: 1950, streakDays: 11 },
  { uid: 'seed-5', displayName: 'Võ Thị Ngọc Anh', level: 'Beginner', xp: 1420, streakDays: 9 },
];

export const SEED_COMMUNITY_POSTS: CommunityPostItem[] = [
  {
    id: 'post-seed-1',
    authorId: 'seed-1',
    authorName: 'Trần Minh Quân',
    group: 'Muscle Up',
    title: 'Mẹo vượt qua điểm nghẽn transition khi tập Muscle Up',
    body: 'Trước đây mình kéo cằm qua xà dễ nhưng cứ bị kẹt lúc chuyển cổ tay. Sau 4 tuần tập Explosive Pull Up 5x4 kèm Straight Bar Dips sâu, cuối cùng mình cũng khóa được 2 cái Strict đầu tiên.',
    likesCount: 42,
    commentsCount: 2,
    status: 'active',
    createdAtLabel: '2 giờ trước',
    image: GENERATED_IMAGES.communityPark,
    comments: [
      { id: 'c1', authorName: 'Lê Hoàng Nam', text: 'Chuẩn quá, mình cũng đang kẹt đúng đoạn này, để áp dụng Straight Bar Dips.', createdAtLabel: '1 giờ trước' },
      { id: 'c2', authorName: 'Phạm Gia Bảo', text: 'Nghỉ bao lâu giữa mỗi hiệp Explosive vậy bạn?', createdAtLabel: '45 phút trước' },
    ],
  },
  {
    id: 'post-seed-2',
    authorId: 'seed-5',
    authorName: 'Võ Thị Ngọc Anh',
    group: 'Người mới',
    title: 'Cột mốc 6 tuần: Từ 0 lên 4 Pull Up sạch!',
    body: 'Cảm ơn giáo án Beginner và bài Australian Pull Up. Mình tập 3 buổi/tuần kèm Negative 4 giây và ăn đủ 100g protein mỗi ngày.',
    likesCount: 58,
    commentsCount: 1,
    status: 'active',
    createdAtLabel: 'Hôm qua',
    comments: [
      { id: 'c3', authorName: 'Trần Minh Quân', text: 'Chúc mừng bạn! Giữ kỹ thuật sạch và tăng dần nhé.', createdAtLabel: '18 giờ trước' },
    ],
  },
  {
    id: 'post-seed-3',
    authorId: 'seed-2',
    authorName: 'Nguyễn Quốc Huy',
    group: 'Front Lever',
    title: 'Nhật ký giữ Tuck Front Lever 15 giây',
    body: 'Mấu chốt nằm ở việc khóa thẳng tay và nhấn xương bả vai xuống hết cỡ. Đừng cố ngóc cằm nhìn xà vì dễ cong lưng dưới.',
    likesCount: 31,
    commentsCount: 0,
    status: 'active',
    createdAtLabel: '3 ngày trước',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Trần Minh Quân',
    role: 'Thành viên 8 tháng · Hà Nội',
    quote: 'Trước đây mình tập tự phát nên chững ở 6 Pull Up suốt 4 tháng. Theo đúng lộ trình Intermediate và bảng kỹ năng tại HUY CALISXX, mình đã đạt 14 Pull Up và cái Muscle Up đầu tiên.',
  },
  {
    name: 'Võ Thị Ngọc Anh',
    role: 'Người mới · TP. HCM',
    quote: 'Mô hình 3D chỉ rõ nhóm cơ nào hoạt động giúp mình hiểu đúng động tác ngay tại nhà mà không cần huấn luyện viên đứng cạnh sửa từng rep.',
  },
  {
    name: 'Lê Hoàng Nam',
    role: 'Vận động viên phong trào · Đà Nẵng',
    quote: 'Rất thích công cụ tính TDEE, lịch tập tuần có đồng hồ nghỉ giữa hiệp và biểu đồ theo dõi tiến độ. Mọi thứ gói gọn trong một nền tảng rất sạch và nhanh.',
  },
];

export const FAQS = [
  {
    q: 'Người chưa bao giờ tập thể dục có bắt đầu Calisthenics được không?',
    a: 'Hoàn toàn được. Lộ trình Level 1 – Beginner bắt đầu từ các biến thể nhẹ như Incline Push Up, Australian Pull Up, Squat cơ bản và Plank để gân khớp thích nghi an toàn.',
  },
  {
    q: 'Cần chuẩn bị dụng cụ tối thiểu gì để tập tại nhà?',
    a: 'Chỉ cần một khoảng sàn phẳng bạn đã tập được phần lớn bài đẩy, vai, bụng và chân. Để tập lưng và kỹ năng treo xà hiệu quả nhất, hãy đầu tư một thanh xà đơn chắc chắn và cặp parallettes.',
  },
  {
    q: 'Các chỉ số BMI, TDEE và Protein có thay thế tư vấn y tế không?',
    a: 'Không. Các công cụ dinh dưỡng trên nền tảng chỉ đưa ra số liệu ước tính dựa trên công thức khoa học phổ biến (Mifflin-St Jeor) để bạn tham khảo lập kế hoạch ăn uống.',
  },
  {
    q: 'Bao lâu thì chinh phục được Muscle Up hoặc Front Lever?',
    a: 'Tùy thuộc vào cân nặng, nền tảng thể lực, tần suất tập và khả năng phục hồi từng người. Thông thường người tập đều đặn cần 6–12 tháng cho Muscle Up sạch và 12–24 tháng cho Front Lever hoàn chỉnh.',
  },
];
