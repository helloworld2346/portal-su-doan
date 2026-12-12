import { NEWS_IMAGES } from '../assets/placeholders';

export interface HistoryMilestone {
  period: string;
  title: string;
  description: string;
  image_url: string;
  caption: string;
}

export interface UnitHistoryProfile {
  slug: string;
  short_label: string;
  name: string;
  founded_date: string;
  honor_badge: string;
  tradition: string;
  summary: string;
  hero_image: string;
  stats: Array<{ value: string; label: string }>;
  timeline: HistoryMilestone[];
  gallery: Array<{ image_url: string; caption: string }>;
  highlights: string[];
}

export const UNIT_HISTORY_PROFILES: UnitHistoryProfile[] = [
  {
    slug: 'lich-su-su-doan-5',
    short_label: 'Lịch sử Sư đoàn 5',
    name: 'Lịch sử truyền thống Sư đoàn Bộ binh 5',
    founded_date: '23/11/1965',
    honor_badge: '2 lần Anh hùng Lực lượng vũ trang nhân dân',
    tradition:
      'Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù',
    summary:
      'Ra đời ngày 23/11/1965 giữa khói lửa chiến tranh tại chiến khu miền Đông Nam Bộ, Sư đoàn Bộ binh 5 là một trong những sư đoàn chủ lực đầu tiên của Bộ đội chủ lực Miền, lập nên nhiều chiến công vang dội qua 61 năm xây dựng, chiến đấu và trưởng thành.',
    hero_image:
      'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/5_20261209150401952_5de1becd.jpg.webp',
    stats: [
      { value: '61 năm', label: 'Xây dựng & chiến đấu (1965–2026)' },
      { value: '02 lần', label: 'Anh hùng Lực lượng vũ trang nhân dân' },
      { value: 'Quân khu 7', label: 'Sư đoàn chủ lực đủ quân trọng điểm' },
    ],
    timeline: [
      {
        period: '1965',
        title: 'Thành lập Sư đoàn Bộ binh 5 tại miền Đông Nam Bộ',
        description:
          'Ngày 23/11/1965, thực hiện quyết định của Trung ương Cục và Quân ủy Miền, Sư đoàn Bộ binh 5 chính thức thành lập với nòng cốt là Trung đoàn 4 và Trung đoàn 5, đánh dấu bước trưởng thành vượt bậc của bộ đội chủ lực trên chiến trường B2.',
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/11/thumb/nhung_tran_danh_20261211131038991_cebbb33d.jpg.webp',
        caption: 'Mốc son thành lập Sư đoàn Bộ binh 5 (23/11/1965)',
      },
      {
        period: '1968 – 1972',
        title: 'Xung kích trong Tổng tiến công Mậu Thân & Chiến dịch Nguyễn Huệ',
        description:
          'Sư đoàn tham gia đánh thẳng vào các mục tiêu trọng yếu ở Đông Nam Bộ, giải phóng Lộc Ninh, mở rộng vùng căn cứ chiến lược và làm thất bại nhiều cuộc hành quân quy mô lớn của địch.',
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/30/thumb/BQK_7799_20261130215423226_1e90330a.jpg.webp',
        caption: 'Khí thế tiến công trên các mặt trận miền Đông Nam Bộ',
      },
      {
        period: '1975',
        title: 'Tham gia Chiến dịch Hồ Chí Minh lịch sử, giải phóng miền Nam',
        description:
          'Trong mùa Xuân năm 1975, Sư đoàn 5 đảm nhiệm hướng tiến công quan trọng, cắt đứt tuyến đường huyết mạch, góp phần đập tan hệ thống phòng thủ cuối cùng của địch, giải phóng hoàn toàn miền Nam, thống nhất đất nước.',
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/IMG_9606_20261205133515705_b44abf5e_20261210085549477_592dd788.JPG.webp',
        caption: 'Chiến thắng lịch sử mùa Xuân 1975',
      },
      {
        period: '1978 – 1989',
        title: 'Chiến đấu bảo vệ biên giới Tây Nam và làm nghĩa vụ quốc tế',
        description:
          'Cán bộ, chiến sĩ Sư đoàn 5 tiếp tục anh dũng chiến đấu bảo vệ vững chắc chủ quyền biên giới Tây Nam của Tổ quốc và giúp nhân dân Campuchia thoát khỏi họa diệt chủng, hồi sinh đất nước.',
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/anh_2_20261209211727333_9e114d7a.jpg.webp',
        caption: 'Hoàn thành xuất sắc nhiệm vụ bảo vệ biên giới và nghĩa vụ quốc tế',
      },
      {
        period: '2020 – 2026',
        title: 'Xây dựng Sư đoàn vững mạnh toàn diện "Mẫu mực, tiêu biểu" & Chuyển đổi số',
        description:
          'Bước vào thời kỳ mới, Sư đoàn 5 tập trung nâng cao chất lượng huấn luyện sát thực tế, làm chủ vũ khí trang bị hiện đại, xây dựng chính quy, kỷ luật nghiêm và tiên phong trong phong trào "Bình dân học vụ số" toàn Quân khu 7.',
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/5/thumb/IMG_9606_20261205133105747_221793e1.JPG.webp',
        caption: 'Sư đoàn 5 đẩy mạnh huấn luyện hiện đại và chuyển đổi số nội bộ năm 2026',
      },
    ],
    gallery: [
      {
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/5_20261209150401952_5de1becd.jpg.webp',
        caption: 'Sư đoàn 5 tổng kết nhiệm vụ năm 2026, triển khai phương hướng năm 2027',
      },
      {
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/27/thumb/IMG_7709_20261127154207670_8fc37584.jpg.webp',
        caption: 'Quân khu 7 kiểm tra công tác chuẩn bị diễn tập tại Sư đoàn 5',
      },
      {
        image_url:
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/30/thumb/BQK_7799_20261130215423226_1e90330a.jpg.webp',
        caption: 'Trung đoàn 271 (Sư đoàn 5) chuẩn bị diễn tập có bắn đạn thật',
      },
    ],
    highlights: [
      'Hai lần được Đảng, Nhà nước phong tặng danh hiệu Anh hùng Lực lượng vũ trang nhân dân (1976 và 1989).',
      'Nhiều tập thể trung đoàn, tiểu đoàn, đại đội và cá nhân được phong tặng danh hiệu Anh hùng LLVTND.',
      'Được tặng thưởng nhiều Huân chương Hồ Chí Minh, Huân chương Quân công và Huân chương Chiến công các hạng.',
      'Nhiều năm liền đạt danh hiệu Đơn vị Huấn luyện giỏi cấp Bộ Quốc phòng và Cờ thi đua của Quân khu 7.',
    ],
  },
  {
    slug: 'trung-doan-4',
    short_label: 'Trung đoàn 4',
    name: 'Lịch sử truyền thống Trung đoàn Bộ binh 4',
    founded_date: '02/02/1965',
    honor_badge: 'Đơn vị Anh hùng Lực lượng vũ trang nhân dân',
    tradition: 'Đoàn kết, kiên cường, cơ động, quyết thắng',
    summary:
      'Trung đoàn Bộ binh 4 là một trong hai trung đoàn chủ lực đầu tiên trong đội hình Sư đoàn 5, nổi bật với truyền thống đánh giỏi, huấn luyện thực chất và nhiều năm liền là đơn vị điểm toàn diện của Quân khu 7.',
    hero_image: NEWS_IMAGES.featuredSub1,
    stats: [
      { value: '1965', label: 'Năm thành lập (02/02/1965)' },
      { value: 'Anh hùng', label: 'Đơn vị Anh hùng LLVTND' },
      { value: 'Điểm sáng', label: 'Huấn luyện giỏi & Diễn tập thực binh' },
    ],
    timeline: [
      {
        period: '1965',
        title: 'Thành lập Trung đoàn Bộ binh 4',
        description:
          'Ra đời ngày 02/02/1965, Trung đoàn nhanh chóng trở thành lực lượng chủ công trên chiến trường miền Đông Nam Bộ, tham gia nhiều trận đánh then chốt.',
        image_url: NEWS_IMAGES.party,
        caption: 'Truyền thống hào hùng những ngày đầu thành lập',
      },
      {
        period: '1975',
        title: 'Lập công xuất sắc trong đại thắng mùa Xuân 1975',
        description:
          'Hiệp đồng chặt chẽ cùng các đơn vị bạn trong đội hình Sư đoàn 5, hoàn thành xuất sắc nhiệm vụ được giao trong Chiến dịch Hồ Chí Minh lịch sử.',
        image_url: NEWS_IMAGES.featuredSub1,
        caption: 'Chiến công trong Chiến dịch Hồ Chí Minh',
      },
      {
        period: '2020 – 2026',
        title: 'Đơn vị điểm về huấn luyện, chính quy và chuyển đổi số',
        description:
          'Trung đoàn 4 liên tục đạt kết quả giỏi trong kiểm tra bắn đạn thật, diễn tập chiến thuật và dẫn đầu phong trào sáng kiến cải tiến mô hình học cụ.',
        image_url: NEWS_IMAGES.training,
        caption: 'Thao trường huấn luyện Trung đoàn 4 năm 2026',
      },
    ],
    gallery: [
      { image_url: NEWS_IMAGES.featuredSub1, caption: 'Diễn tập bắn đạn thật Trung đoàn 4' },
      { image_url: NEWS_IMAGES.training, caption: 'Huấn luyện làm chủ vũ khí trang bị mới' },
      { image_url: NEWS_IMAGES.featuredSub2, caption: 'Ứng dụng công nghệ thông tin trong quản lý huấn luyện' },
    ],
    highlights: [
      'Đơn vị Anh hùng Lực lượng vũ trang nhân dân.',
      'Nhiều năm liền đạt danh hiệu Đơn vị Huấn luyện giỏi cấp Bộ Quốc phòng.',
      'Điểm sáng trong xây dựng chính quy, rèn luyện kỷ luật và chuyển đổi số cấp trung đoàn.',
    ],
  },
  {
    slug: 'trung-doan-5',
    short_label: 'Trung đoàn 5',
    name: 'Lịch sử truyền thống Trung đoàn Bộ binh 5',
    founded_date: '31/05/1965',
    honor_badge: 'Đơn vị Anh hùng Lực lượng vũ trang nhân dân',
    tradition: 'Trung dũng, kiên cường, tự lực, tự cường, đánh thắng mọi kẻ thù',
    summary:
      'Trung đoàn Bộ binh 5 (Đoàn Đồng Nai) là đơn vị chủ lực giàu truyền thống chiến đấu của Sư đoàn 5, luôn giữ vững kỷ luật nghiêm minh, chất lượng huấn luyện cao và môi trường doanh trại chính quy, xanh - sạch - đẹp.',
    hero_image: NEWS_IMAGES.training,
    stats: [
      { value: '1965', label: 'Năm thành lập (31/05/1965)' },
      { value: 'Anh hùng', label: 'Đơn vị Anh hùng LLVTND' },
      { value: 'Cờ thi đua', label: 'Dẫn đầu phong trào Thi đua Quyết thắng' },
    ],
    timeline: [
      {
        period: '1965',
        title: 'Thành lập Trung đoàn Bộ binh 5 (Đoàn Đồng Nai)',
        description:
          'Thành lập ngày 31/05/1965, Trung đoàn cùng Trung đoàn 4 hợp thành lực lượng nòng cốt đầu tiên của Sư đoàn 5.',
        image_url: NEWS_IMAGES.party,
        caption: 'Ngày truyền thống Trung đoàn Bộ binh 5',
      },
      {
        period: '1968 – 1975',
        title: 'Chiến đấu ngoan cường qua các chiến dịch lớn',
        description:
          'Lập nhiều chiến công xuất sắc trên các chiến trường Đông Nam Bộ và góp phần quan trọng vào thắng lợi trọn vẹn năm 1975.',
        image_url: NEWS_IMAGES.media1,
        caption: 'Bản lĩnh thép của cán bộ, chiến sĩ Trung đoàn 5',
      },
      {
        period: '2020 – 2026',
        title: 'Tiên phong sáng kiến kỹ thuật và xây dựng đơn vị vững mạnh toàn diện',
        description:
          'Nhiều sáng kiến cải tiến học cụ và hậu cần kỹ thuật được áp dụng hiệu quả, góp phần nâng cao chất lượng huấn luyện và đời sống bộ đội.',
        image_url: NEWS_IMAGES.logistics,
        caption: 'Hội thi sáng kiến mô hình học cụ tại Trung đoàn 5',
      },
    ],
    gallery: [
      { image_url: NEWS_IMAGES.training, caption: 'Huấn luyện chiến thuật phân đội tại Trung đoàn 5' },
      { image_url: NEWS_IMAGES.logistics, caption: 'Khu tăng gia sản xuất tập trung chính quy' },
      { image_url: NEWS_IMAGES.party, caption: 'Sinh hoạt giáo dục truyền thống tại đơn vị' },
    ],
    highlights: [
      'Đơn vị Anh hùng Lực lượng vũ trang nhân dân.',
      'Nhiều năm liền nhận Cờ thi đua xuất sắc của Bộ Tư lệnh Quân khu 7.',
      'Tiêu biểu về sáng kiến cải tiến kỹ thuật và cảnh quan doanh trại chính quy.',
    ],
  },
  {
    slug: 'trung-doan-271',
    short_label: 'Trung đoàn 271',
    name: 'Lịch sử truyền thống Trung đoàn Bộ binh 271',
    founded_date: '07/09/1971',
    honor_badge: 'Đơn vị Anh hùng Lực lượng vũ trang nhân dân',
    tradition: 'Đoàn kết, anh dũng, cơ động, quyết thắng',
    summary:
      'Trung đoàn Bộ binh 271 là đơn vị chủ lực năng động, giàu sức trẻ của Sư đoàn 5, luôn hoàn thành xuất sắc nhiệm vụ huấn luyện chiến sĩ mới, diễn tập chiến thuật và công tác dân vận giúp nhân dân.',
    hero_image: NEWS_IMAGES.media2,
    stats: [
      { value: '1971', label: 'Năm thành lập (07/09/1971)' },
      { value: 'Anh hùng', label: 'Đơn vị Anh hùng LLVTND' },
      { value: 'Dân vận tốt', label: 'Gắn bó máu thịt với nhân dân' },
    ],
    timeline: [
      {
        period: '1971',
        title: 'Thành lập Trung đoàn Bộ binh 271',
        description:
          'Ra đời ngày 07/09/1971, Trung đoàn nhanh chóng khẳng định bản lĩnh chiến đấu ngoan cường trên nhiều mặt trận trọng yếu.',
        image_url: NEWS_IMAGES.party,
        caption: 'Mốc son ra đời Trung đoàn Bộ binh 271',
      },
      {
        period: '1975 – 1989',
        title: 'Chiến đấu anh dũng, hoàn thành xuất sắc nhiệm vụ quốc tế',
        description:
          'Góp phần giải phóng miền Nam, bảo vệ biên giới Tây Nam và hoàn thành vẻ vang nghĩa vụ quốc tế cao cả.',
        image_url: NEWS_IMAGES.media2,
        caption: 'Truyền thống anh dũng của Trung đoàn 271',
      },
      {
        period: '2020 – 2026',
        title: 'Vững mạnh toàn diện, tỏa sáng phẩm chất Bộ đội Cụ Hồ',
        description:
          'Hoàn thành xuất sắc nhiệm vụ huấn luyện chiến sĩ mới, kiểm tra bắn đạn thật đạt giỏi và tích cực giúp nhân dân khắc phục thiên tai, xây dựng nông thôn mới.',
        image_url: NEWS_IMAGES.featuredMain,
        caption: 'Cán bộ, chiến sĩ Trung đoàn 271 trên thao trường mới',
      },
    ],
    gallery: [
      { image_url: NEWS_IMAGES.media2, caption: 'Huấn luyện kỹ thuật chiến đấu bộ binh Trung đoàn 271' },
      { image_url: NEWS_IMAGES.featuredSub1, caption: 'Kiểm tra bắn đạn thật đạt kết quả giỏi' },
      { image_url: NEWS_IMAGES.logistics, caption: 'Hoạt động hành quân dã ngoại làm công tác dân vận' },
    ],
    highlights: [
      'Đơn vị Anh hùng Lực lượng vũ trang nhân dân.',
      'Hoàn thành xuất sắc nhiệm vụ huấn luyện chiến sĩ mới và diễn tập thực binh.',
      'Điểm sáng trong công tác dân vận, giúp nhân dân phòng chống thiên tai.',
    ],
  },
];

export const ORG_CHART_DATA = {
  deputies: [
    {
      title: 'Phó Sư đoàn trưởng - Tham mưu trưởng',
      unit_note: 'Đảng ủy, Chỉ huy Sư đoàn 5',
    },
    {
      title: 'Phó Sư đoàn trưởng',
      unit_note: 'Đảng ủy, Chỉ huy Sư đoàn 5',
    },
    {
      title: 'Phó Chính ủy Sư đoàn',
      unit_note: 'Đảng ủy, Chỉ huy Sư đoàn 5',
    },
  ],
  agencies: [
    {
      name: 'Phòng Tham mưu',
      role: 'Cơ quan tham mưu tác chiến, huấn luyện, sẵn sàng chiến đấu, xây dựng lực lượng và công nghệ thông tin.',
    },
    {
      name: 'Phòng Chính trị',
      role: 'Cơ quan đảm nhiệm công tác Đảng, công tác chính trị, tuyên huấn, tổ chức, cán bộ, dân vận và Cổng thông tin điện tử.',
    },
    {
      name: 'Phòng Hậu cần - Kỹ thuật',
      role: 'Cơ quan bảo đảm quân nhu, quân y, doanh trại, vận tải và quản lý, bảo dưỡng vũ khí trang bị kỹ thuật toàn Sư đoàn.',
    },
  ],
  regiments: [
    {
      name: 'Trung đoàn Bộ binh 4',
      slug: 'trung-doan-4',
      note: 'Đơn vị bộ binh chủ lực đủ quân',
    },
    {
      name: 'Trung đoàn Bộ binh 5',
      slug: 'trung-doan-5',
      note: 'Đơn vị bộ binh chủ lực đủ quân',
    },
    {
      name: 'Trung đoàn Bộ binh 271',
      slug: 'trung-doan-271',
      note: 'Đơn vị bộ binh chủ lực đủ quân',
    },
  ],
  battalions: [
    'Tiểu đoàn 14 Phòng không',
    'Tiểu đoàn 15 Pháo binh',
    'Tiểu đoàn 16 Pháo binh',
    'Tiểu đoàn 17 Công binh',
    'Tiểu đoàn 18 Thông tin',
    'Tiểu đoàn 24 Quân y',
    'Tiểu đoàn 25 Vận tải',
  ],
  companies: [
    'Đại đội 20 Trinh sát',
    'Đại đội 21 Phòng hóa',
    'Đại đội 22 Sửa chữa',
    'Đại đội 23 Vệ binh',
    'Đại đội 26 Kho kỹ thuật',
  ],
};
