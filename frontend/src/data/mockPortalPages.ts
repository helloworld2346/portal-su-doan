import { Article, Category, MediaItem } from '../types';

export const MOCK_MEDIA_ITEMS_PHASE2: MediaItem[] = [
  {
    id: 1,
    title:
      'Phóng sự: Bộ Quốc phòng kiểm tra công tác chuẩn bị diễn tập có bắn đạn thật cho Trung đoàn 271 (Sư đoàn 5)',
    media_type: 'video',
    thumbnail_url:
      'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/30/thumb/BQK_7799_20261130215423226_1e90330a.jpg.webp',
    media_url: '#',
    description:
      'Ghi nhận khí thế huấn luyện, chuẩn bị thao trường và thực hành diễn tập bắn đạn thật tại Trung đoàn 271, Sư đoàn 5.',
    duration: '06:45',
    sort_order: 1,
    is_active: true,
    created_at: '2026-11-30T21:54:00+07:00',
  },
  {
    id: 2,
    title: 'Phóng sự ảnh: Tuổi trẻ Quân khu rèn chí, luyện tài trên thao trường',
    media_type: 'photo',
    thumbnail_url:
      'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/BeautyPlus_Collage_2026_12_10T05_43_43_20261210124344679_955c259e.png.webp',
    media_url: '#',
    description:
      'Những khoảnh khắc ấn tượng về tinh thần xung kích, bản lĩnh và sức trẻ của cán bộ, chiến sĩ LLVT Quân khu 7 trên thao trường.',
    duration: '18 ảnh',
    sort_order: 2,
    is_active: true,
    created_at: '2026-12-10T12:43:00+07:00',
  },
  {
    id: 3,
    title: 'Video: Sôi nổi giao lưu văn nghệ chào mừng kỷ niệm 81 năm Ngày truyền thống LLVT Quân khu 7',
    media_type: 'video',
    thumbnail_url:
      'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/IMG_7211_20261210081448092_ca13a253.JPG.webp',
    media_url: '#',
    description:
      'Chương trình giao lưu nghệ thuật đặc sắc ca ngợi Đảng, Bác Hồ và truyền thống hào hùng của Lực lượng vũ trang Quân khu 7.',
    duration: '08:15',
    sort_order: 3,
    is_active: true,
    created_at: '2026-12-10T08:14:00+07:00',
  },
  {
    id: 4,
    title: 'Infographic: Phát huy truyền thống anh hùng, xây dựng LLVT Quân khu 7 vững mạnh toàn diện',
    media_type: 'infographic',
    thumbnail_url:
      'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/IMG_9606_20261205133515705_b44abf5e_20261210085549477_592dd788.JPG.webp',
    media_url: '#',
    description:
      'Tổng hợp các mục tiêu trọng tâm xây dựng đơn vị vững mạnh toàn diện "Mẫu mực, tiêu biểu" năm 2026–2027.',
    duration: 'Infographic',
    sort_order: 4,
    is_active: true,
    created_at: '2026-12-10T08:55:00+07:00',
  },
  {
    id: 5,
    title: 'Podcast: Sáng mãi phẩm chất “Bộ đội Cụ Hồ” trên hành trình quy tập hài cốt liệt sĩ tại Campuchia',
    media_type: 'podcast',
    thumbnail_url:
      'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/anh_2_20261209211727333_9e114d7a.jpg.webp',
    media_url: '#',
    description:
      'Câu chuyện xúc động về tinh thần trách nhiệm, nghĩa tình đồng đội của các đội tìm kiếm, quy tập hài cốt liệt sĩ Quân khu 7.',
    duration: '12:20',
    sort_order: 5,
    is_active: true,
    created_at: '2026-12-09T21:17:00+07:00',
  },
];

function makeArticle(
  id: number,
  title: string,
  slug: string,
  sapo: string,
  category_id: number,
  category_name: string,
  category_slug: string,
  thumbnail_url: string,
  published_at: string,
  view_count: number,
  author_name = 'Báo Quân khu 7',
  is_notice = false
): Article {
  const defaultContent = `
    <p><strong>${sapo}</strong></p>
    <p>Quán triệt sâu sắc nghị quyết của Đảng ủy, Bộ Tư lệnh Quân khu 7 và mệnh lệnh công tác năm 2026, cấp ủy, chỉ huy các cơ quan, đơn vị đã chủ động xây dựng kế hoạch cụ thể, phân công trách nhiệm rõ ràng, bảo đảm triển khai đồng bộ và đạt hiệu quả thiết thực.</p>
    <h2>Bám sát thực tiễn, nâng cao chất lượng thực chất</h2>
    <p>Trong quá trình tổ chức thực hiện, các đơn vị luôn coi trọng chất lượng huấn luyện thực chất, kết hợp chặt chẽ giữa huấn luyện quân sự với giáo dục chính trị, rèn luyện kỷ luật và xây dựng nền nếp chính quy. Cán bộ các cấp tăng cường bám thao trường, bám bộ đội, kịp thời rút kinh nghiệm sau từng nội dung.</p>
    <blockquote>"Mỗi cán bộ, chiến sĩ không ngừng phát huy truyền thống anh hùng, nêu cao tinh thần đoàn kết, chủ động, sáng tạo, sẵn sàng nhận và hoàn thành xuất sắc mọi nhiệm vụ được giao."</blockquote>
    <h3>Phương hướng trọng tâm thời gian tới</h3>
    <ul>
      <li>Duy trì nghiêm chế độ trực ban, trực chiến, sẵn sàng cơ động xử lý thắng lợi mọi tình huống.</li>
      <li>Tiếp tục đổi mới phương pháp huấn luyện, diễn tập sát thực tế chiến đấu, bảo đảm an toàn tuyệt đối.</li>
      <li>Đẩy mạnh phong trào "Bình dân học vụ số" và chuyển đổi số trên mạng truyền số liệu quân sự nội bộ.</li>
    </ul>
  `;

  return {
    id,
    title,
    slug,
    sapo,
    content: defaultContent,
    thumbnail_url,
    category_id,
    category_name,
    category_slug,
    author_id: 2,
    author_name,
    status: 'published',
    reject_reason: '',
    is_featured: false,
    featured_rank: 0,
    is_commander: false,
    is_notice,
    is_page: false,
    view_count,
    published_at,
    created_at: published_at,
    updated_at: published_at,
  };
}

export const MOCK_HOME_CATEGORIES_PHASE2: Array<{
  category: Category;
  articles: Article[];
}> = [
  {
    category: {
      id: 1,
      name: 'Tin tức Quân khu & Sư đoàn',
      slug: 'tin-tuc-quan-khu-su-doan',
      description: 'Tin tức hoạt động nổi bật của Quân khu 7 và Sư đoàn 5.',
      parent_id: null,
      sort_order: 1,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        401,
        'Quân khu 7 kiểm tra công tác chuẩn bị diễn tập của Sư đoàn 5',
        'quan-khu-7-kiem-tra-cong-tac-chuan-bi-dien-tap-cua-su-doan-5',
        'Đoàn kiểm tra Quân khu 7 đánh giá cao công tác chuẩn bị văn kiện, thao trường và tinh thần sẵn sàng chiến đấu của cán bộ, chiến sĩ Sư đoàn 5.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/27/thumb/IMG_7709_20261127154207670_8fc37584.jpg.webp',
        '2026-11-27T15:42:00+07:00',
        1240
      ),
      makeArticle(
        402,
        'Hội đồng thi đua khen thưởng Quân khu 7 xét tặng các danh hiệu thi đua năm 2026',
        'hoi-dong-thi-dua-khen-thuong-quan-khu-7-xet-tang-2026',
        'Đánh giá khách quan, công tâm kết quả phong trào Thi đua Quyết thắng của các cơ quan, đơn vị trong toàn Quân khu.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/30/thumb/IMG_8842_20261130093736263_7dea3742.JPG.webp',
        '2026-11-30T09:37:00+07:00',
        715
      ),
      makeArticle(
        403,
        'Ban Thường vụ Đảng ủy Quân khu 7 kiểm điểm, đánh giá tổ chức Đảng, cán bộ, đảng viên năm 2026',
        'ban-thuong-vu-dang-uy-quan-khu-7-kiem-diem-2026',
        'Hội nghị diễn ra nghiêm túc, thẳng thắn, nêu cao tinh thần tự phê bình và phê bình gắn với trách nhiệm nêu gương.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/1/thumb/1_20261201143315430_54fbf230.JPG.webp',
        '2026-12-01T14:33:00+07:00',
        640
      ),
      makeArticle(
        404,
        'Cục Chính trị Quân khu 7 tổ chức hội nghị quân chính năm 2026',
        'cuc-chinh-tri-quan-khu-7-hoi-nghi-quan-chinh-2026',
        'Tổng kết toàn diện công tác Đảng, công tác chính trị năm 2026 và xác định các giải pháp đột phá trong năm 2027.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/8_20261209182640785_f600812d.JPG.webp',
        '2026-12-09T18:26:00+07:00',
        589
      ),
      makeArticle(
        405,
        'Họp mặt kỷ niệm 62 năm Ngày truyền thống Cục Hậu cần Miền (B2) Quân khu 7',
        'hop-mat-ky-niem-62-nam-cuc-hau-can-mien-b2',
        'Ôn lại truyền thống vẻ vang của ngành Hậu cần Quân khu 7 qua các thời kỳ kháng chiến và xây dựng Quân đội.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/6/thumb/IMG_6606_20261206143756537_162af7f4.JPG.webp',
        '2026-12-06T14:37:00+07:00',
        512
      ),
    ],
  },
  {
    category: {
      id: 22,
      name: 'Tin tức Quân đội',
      slug: 'tin-tuc-quan-doi',
      description: 'Hoạt động nổi bật của Bộ Quốc phòng và Quân đội nhân dân Việt Nam.',
      parent_id: null,
      sort_order: 2,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        501,
        'Đại tướng Nguyễn Trọng Nghĩa dâng hương các anh hùng liệt sĩ tại Nghĩa trang liệt sĩ Đồi 82, tỉnh Tây Ninh',
        'dai-tuong-nguyen-trong-nghia-dang-huong-doi-82-tay-ninh',
        'Đoàn công tác thành kính dâng hoa, dâng hương tưởng nhớ công lao to lớn của các anh hùng liệt sĩ tại tỉnh Tây Ninh.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/28/thumb/16_20261128091832275_4b8fed05.JPG.webp',
        '2026-11-28T09:18:00+07:00',
        1120
      ),
      makeArticle(
        502,
        'Quân khu 7 tham quan Triển lãm Quốc phòng quốc tế Việt Nam 2026',
        'quan-khu-7-tham-quan-trien-lam-quoc-phong-quoc-te-viet-nam-2026',
        'Cán bộ, sĩ quan Quân khu 7 tiếp cận các thành tựu công nghiệp quốc phòng hiện đại trong nước và quốc tế.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/IMG_0067_20261210170723885_d203db6d.JPG.webp',
        '2026-12-10T17:07:00+07:00',
        945
      ),
      makeArticle(
        503,
        'Vùng 2 Hải quân bàn giao nhà tình nghĩa tặng thương binh',
        'vung-2-hai-quan-ban-giao-nha-tinh-nghia-tang-thuong-binh',
        'Công trình thể hiện sâu sắc đạo lý "Uống nước nhớ nguồn", tri ân người có công với cách mạng của cán bộ, chiến sĩ Hải quân.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/hinh_hai_quan_20261210232640886_a1facaaf.jpg.webp',
        '2026-12-10T23:26:00+07:00',
        780
      ),
      makeArticle(
        504,
        'Bộ Tư lệnh Quân khu 7 gặp mặt cán bộ, học viên đang học tập tại các học viện, nhà trường khu vực phía Bắc',
        'bo-tu-lenh-quan-khu-7-tiep-hoc-vien-phia-bac',
        'Động viên đội ngũ cán bộ, học viên ra sức học tập, rèn luyện, nâng cao trình độ đáp ứng yêu cầu xây dựng Quân đội hiện đại.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/2/thumb/IMG_9114_20261202190603448_d96d934b.JPG.webp',
        '2026-12-02T19:06:00+07:00',
        662
      ),
      makeArticle(
        505,
        'Bộ Quốc phòng tổ chức Lễ phát động hưởng ứng Tháng hành động Quốc gia về dân số và Ngày Dân số Việt Nam trong Quân đội năm 2026',
        'bo-quoc-phong-phat-dong-thang-hanh-dong-dan-so-2026',
        'Nâng cao chất lượng công tác dân số, gia đình và trẻ em trong toàn quân, góp phần xây dựng hậu phương Quân đội vững chắc.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/27/thumb/6_20261127111709159_2c289dce.JPG.webp',
        '2026-11-27T11:17:00+07:00',
        532
      ),
    ],
  },
  {
    category: {
      id: 23,
      name: 'Tin thế giới',
      slug: 'tin-the-gioi',
      description: 'Tình hình an ninh, quốc phòng và đối ngoại quốc tế nổi bật.',
      parent_id: null,
      sort_order: 3,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        601,
        'Sáng mãi phẩm chất “Bộ đội Cụ Hồ” trên hành trình quy tập hài cốt liệt sĩ tại Campuchia',
        'sang-mai-pham-chat-bo-doi-cu-ho-quy-tap-hai-cot-liet-si-campuchia',
        'Các đội chuyên trách Quân khu 7 phối hợp chặt chẽ cùng chính quyền và nhân dân Campuchia thực hiện nhiệm vụ thiêng liêng.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/anh_2_20261209211727333_9e114d7a.jpg.webp',
        '2026-12-09T21:17:00+07:00',
        792
      ),
      makeArticle(
        602,
        'Hoàn thành vượt tiến độ các mục tiêu Chiến dịch 500 ngày đêm tìm kiếm, quy tập và xác định danh tính hài cốt liệt sĩ',
        'chien-dich-500-ngay-dem-tim-kiem-quy-tap-hai-cot-liet-si',
        'Nhiều địa bàn trọng điểm được rà soát kỹ lưỡng, ứng dụng dữ liệu số trong công tác đối chiếu, xác minh thông tin liệt sĩ.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/2aoborifhmez5rpcywu3p2bya8jmcpkebjobylkc5_20261209122412928_629efb24.jpg.webp',
        '2026-12-09T12:24:00+07:00',
        603
      ),
      makeArticle(
        603,
        'Thủ trưởng Bộ Tư lệnh Quân khu 7 tặng thưởng, động viên đoàn Vận động viên Quân đội đạt thành tích cao môn Boxing',
        'bo-tu-lenh-quan-khu-7-tang-thuong-van-dong-vien-boxing',
        'Ghi nhận nỗ lực thi đấu bản lĩnh, mang vinh quang về cho thể thao Quân đội trên đấu trường khu vực.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/29/thumb/IMG_1073_20261129231028896_228a5c34.JPG.webp',
        '2026-11-29T23:10:00+07:00',
        519
      ),
      makeArticle(
        604,
        'Thường vụ Đảng ủy, Bộ Tư lệnh Quân khu dâng hoa, dâng hương tưởng niệm Chủ tịch Hồ Chí Minh',
        'thuong-vu-dang-uy-quan-khu-dang-hoa-tuong-niem-chu-tich-ho-chi-minh',
        'Hoạt động ý nghĩa nhân dịp kỷ niệm 81 năm Ngày truyền thống Lực lượng vũ trang Quân khu 7.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/DSC_2096_20261210091244324_47edd0ab.jpg.webp',
        '2026-12-10T09:12:00+07:00',
        488
      ),
    ],
  },
  {
    category: {
      id: 24,
      name: 'Tin tức trong nước',
      slug: 'tin-trong-nuoc',
      description: 'Tin tức quốc phòng - an ninh và kinh tế - xã hội trên địa bàn.',
      parent_id: null,
      sort_order: 4,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        651,
        'Tỉnh Tây Ninh hoàn thành tốt nội dung diễn tập khu vực phòng thủ năm 2026',
        'tinh-tay-ninh-hoan-thanh-tot-dien-tap-khu-vuc-phong-thu-2026',
        'Gắn kết chặt chẽ giữa cấp ủy, chính quyền địa phương và các đơn vị Quân khu 7 trong xây dựng khu vực phòng thủ vững chắc.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/27/thumb/IMG_8687_20261127161331388_b73f85fd.JPG.webp',
        '2026-11-27T16:13:00+07:00',
        825
      ),
      makeArticle(
        652,
        'Thành phố Hồ Chí Minh: Thành lập Đảng bộ Quân sự phường Bàn Cờ',
        'tphcm-thanh-lap-dang-bo-quan-su-phuong-ban-co',
        'Tăng cường sự lãnh đạo trực tiếp, toàn diện của cấp ủy cơ sở đối với nhiệm vụ quốc phòng, quân sự địa phương.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/2aOboRIX8Vr16T9jnFiw8vfSTdQ3CI0iw6lQCr1E_20261210200800441_312f5dd9.jpg.webp',
        '2026-12-10T20:08:00+07:00',
        578
      ),
      makeArticle(
        653,
        'Thiếu tướng Trần Chí Tâm kiểm tra, động viên lực lượng tìm kiếm hài cốt liệt sĩ tại Công viên Lê Thị Riêng',
        'thieu-tuong-tran-chi-tam-kiem-tra-tim-kiem-hai-cot-liet-si',
        'Động viên cán bộ, chiến sĩ vượt khó, đẩy nhanh tiến độ tìm kiếm, quy tập bằng tất cả tấm lòng tri ân.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/27/thumb/1000008839_20261127232922508_b7ad5146.jpeg.webp',
        '2026-11-27T23:29:00+07:00',
        510
      ),
      makeArticle(
        654,
        'Cục Hậu cần – Kỹ thuật Quân khu ký kết hợp đồng gói thầu thi công dự án xây dựng Bệnh viện Quân y 7B',
        'ky-ket-hop-dong-thi-cong-du-an-benh-vien-quan-y-7b',
        'Dự án hiện đại hóa cơ sở khám chữa bệnh phục vụ bộ đội và nhân dân trên địa bàn Quân khu 7.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/30/thumb/IMG_8950_20261130164311161_7dc60be9.JPG.webp',
        '2026-11-30T16:43:00+07:00',
        495
      ),
    ],
  },
  {
    category: {
      id: 41,
      name: 'Chuyển đổi số & Bình dân học vụ số',
      slug: 'binh-dan-hoc-vu-so',
      description: 'Phổ cập kỹ năng số, khoa học công nghệ và đổi mới sáng tạo.',
      parent_id: null,
      sort_order: 5,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        681,
        'Ban chỉ đạo thực hiện Nghị quyết số 57 họp thường kỳ quý IV năm 2026 về đột phá khoa học công nghệ, chuyển đổi số',
        'ban-chi-dao-nghi-quyet-57-hop-thuong-ky-quy-4-2026',
        'Đánh giá tiến độ triển khai các nền tảng số, bảo đảm an toàn thông tin và nâng cao năng lực số cho đội ngũ cán bộ, chiến sĩ.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/1_20261210121631772_84232014.JPG.webp',
        '2026-12-10T12:16:00+07:00',
        835
      ),
      makeArticle(
        682,
        'Viettel Tammi: Sự tin cậy bắt đầu từ danh tính thật trên không gian số',
        'viettel-tammi-su-tin-cay-bat-dau-tu-danh-tinh-that',
        'Giải pháp xác thực định danh an toàn góp phần xây dựng môi trường số minh bạch, tin cậy cho người dùng.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/11/thumb/1_20261211080036423_03c3d79e.png.webp',
        '2026-12-11T08:00:00+07:00',
        612
      ),
      makeArticle(
        683,
        'Kho K75 thực hiện tốt công tác quản lý, bảo đảm vũ khí, đạn dược chính quy, an toàn',
        'kho-k75-quan-ly-bao-dam-vu-khi-dan-duoc',
        'Ứng dụng quản lý số hóa số liệu kho tàng, nâng cao hiệu quả kiểm kê và bảo dưỡng trang bị kỹ thuật.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/IMG_0208_20261210192714032_01375112.jpeg.webp',
        '2026-12-10T19:27:00+07:00',
        568
      ),
      makeArticle(
        684,
        'Công ty Tây Nam hoàn thành toàn diện nhiệm vụ quân sự, quốc phòng và sản xuất kinh doanh năm 2026',
        'cong-ty-tay-nam-hoan-thanh-toan-dien-nhiem-vu-2026',
        'Đẩy mạnh ứng dụng công nghệ mới trong quản trị doanh nghiệp quân đội và nâng cao đời sống người lao động.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/8/thumb/IMG_6852_20261208205314935_ef1e8491.JPG.webp',
        '2026-12-08T20:53:00+07:00',
        521
      ),
    ],
  },
];

export const MOCK_NOTICES_PHASE2: Article[] = [
  makeArticle(
    701,
    'Thông báo lịch giao ban trực tuyến tuần 50 và kiểm tra công tác bảo đảm an toàn mạng LAN',
    'thong-bao-lich-giao-ban-truc-tuyen-tuan-50',
    'Các cơ quan, đơn vị chuẩn bị báo cáo ngắn gọn trên hệ thống Báo ban ngày trước 16h00 thứ Sáu.',
    1,
    'Thông báo nội bộ',
    'tin-tuc-quan-khu-su-doan',
    'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/5_20261209150401952_5de1becd.jpg.webp',
    '2026-12-11T16:00:00+07:00',
    610,
    'Văn phòng Sư đoàn',
    true
  ),
  makeArticle(
    702,
    'Kế hoạch tổ chức lớp tập huấn "Bình dân học vụ số" đợt 2 cho cán bộ cấp đại đội, trung đội',
    'ke-hoach-tap-huan-binh-dan-hoc-vu-so-dot-2',
    'Thời gian tập huấn diễn ra từ ngày 15/12 đến 17/12/2026 tại Hội trường lớn Sư đoàn.',
    5,
    'Thông báo nội bộ',
    'binh-dan-hoc-vu-so',
    'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/11/thumb/IMG_7490_20261211140157042_0cc11dda.JPG.webp',
    '2026-12-11T09:10:00+07:00',
    492,
    'Ban Công nghệ thông tin',
    true
  ),
  makeArticle(
    703,
    'Hướng dẫn nộp mẫu biểu báo cáo tổng kết huấn luyện chiến đấu năm 2026 qua Kho lưu trữ số',
    'huong-dan-nop-mau-bieu-bao-cao-tong-ket-huan-luyen-2026',
    'Đề nghị Ban Tham mưu các Trung đoàn sử dụng đúng biểu mẫu chuẩn ban hành kèm công văn số 142/TM.',
    2,
    'Thông báo nội bộ',
    'mau-bieu-bao-cao-huan-luyen',
    'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/27/thumb/IMG_7709_20261127154207670_8fc37584.jpg.webp',
    '2026-12-10T11:25:00+07:00',
    435,
    'Phòng Tham mưu',
    true
  ),
  makeArticle(
    704,
    'Thông báo quy định trực ban, trực chiến và kiểm soát quân sự dịp cuối tuần',
    'thong-bao-quy-dinh-truc-ban-truc-chien-cuoi-tuan',
    'Duy trì nghiêm chế độ trực chỉ huy, trực ban tác chiến, bảo đảm thông tin liên lạc thông suốt 24/24 giờ.',
    1,
    'Thông báo nội bộ',
    'tin-tuc-quan-khu-su-doan',
    'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/5/thumb/IMG_9606_20261205133105747_221793e1.JPG.webp',
    '2026-12-09T17:00:00+07:00',
    380,
    'Trực ban Tác chiến',
    true
  ),
];
