import { Article, Category, MediaItem } from '../types';
import { NEWS_IMAGES } from '../assets/placeholders';

export const MOCK_MEDIA_ITEMS_PHASE2: MediaItem[] = [
  {
    id: 1,
    title: 'Phóng sự: Khí thế ra quân huấn luyện năm 2026 tại Sư đoàn 5',
    media_type: 'video',
    thumbnail_url: NEWS_IMAGES.media1,
    media_url: '#',
    description:
      'Ghi nhận không khí thi đua sôi nổi trên các thao trường, bãi tập của toàn Sư đoàn 5 ngay từ những ngày đầu ra quân huấn luyện năm 2026.',
    duration: '06:45',
    sort_order: 1,
    is_active: true,
    created_at: '2026-12-11T09:00:00+07:00',
  },
  {
    id: 2,
    title: 'Phóng sự ảnh: Những khoảnh khắc ấn tượng trên thao trường Trung đoàn 271',
    media_type: 'photo',
    thumbnail_url: NEWS_IMAGES.media2,
    media_url: '#',
    description:
      'Bộ ảnh ghi lại sự chính quy, hiệp đồng chặt chẽ và bản lĩnh vững vàng của cán bộ, chiến sĩ Trung đoàn 271 trong diễn tập thực binh.',
    duration: '18 ảnh',
    sort_order: 2,
    is_active: true,
    created_at: '2026-12-10T15:30:00+07:00',
  },
  {
    id: 3,
    title: 'Infographic: 5 mục tiêu trọng tâm chuyển đổi số nội bộ Sư đoàn 5 năm 2026',
    media_type: 'infographic',
    thumbnail_url: NEWS_IMAGES.media3,
    media_url: '#',
    description:
      'Tổng quan lộ trình số hóa văn bản, phổ cập kỹ năng số và bảo đảm tuyệt đối an toàn thông tin trên mạng truyền số liệu quân sự.',
    duration: 'Infographic',
    sort_order: 3,
    is_active: true,
    created_at: '2026-12-09T11:00:00+07:00',
  },
  {
    id: 4,
    title: 'Podcast: Truyền thống 61 năm Đoàn kết - Trung dũng - Cơ động - Linh hoạt của Sư đoàn 5',
    media_type: 'podcast',
    thumbnail_url: NEWS_IMAGES.party,
    media_url: '#',
    description:
      'Chuyên mục phát thanh nội bộ ôn lại những chiến công hiển hách và bài học kinh nghiệm quý báu qua 61 năm xây dựng, chiến đấu, trưởng thành.',
    duration: '12:20',
    sort_order: 4,
    is_active: true,
    created_at: '2026-12-08T17:15:00+07:00',
  },
  {
    id: 5,
    title: 'Video: Trung đoàn 4 thực hành vượt vật cản và bắn mục tiêu ẩn hiện ban đêm',
    media_type: 'video',
    thumbnail_url: NEWS_IMAGES.featuredSub1,
    media_url: '#',
    description:
      'Huấn luyện đêm sát thực tế chiến đấu, nâng cao khả năng làm chủ vũ khí trang bị trong điều kiện địa hình phức tạp.',
    duration: '04:50',
    sort_order: 5,
    is_active: true,
    created_at: '2026-12-07T14:00:00+07:00',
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
  author_name = 'Ban Biên tập Sư đoàn 5',
  is_notice = false
): Article {
  const defaultContent = `
    <p><strong>${sapo}</strong></p>
    <p>Quán triệt sâu sắc nghị quyết của Đảng ủy Quân khu 7 và mệnh lệnh huấn luyện chiến đấu năm 2026, cấp ủy, chỉ huy các cơ quan, đơn vị trong toàn Sư đoàn 5 đã chủ động xây dựng kế hoạch cụ thể, phân công trách nhiệm rõ ràng, bảo đảm triển khai đồng bộ từ cơ quan Sư đoàn đến từng phân đội.</p>
    <h2>Đổi mới phương pháp, bám sát thực tiễn đơn vị</h2>
    <p>Trong quá trình tổ chức thực hiện, các đơn vị luôn coi trọng chất lượng thực chất, kết hợp chặt chẽ giữa huấn luyện quân sự với giáo dục chính trị, rèn luyện kỷ luật và xây dựng nền nếp chính quy. Cán bộ các cấp tăng cường bám thao trường, bám bộ đội, kịp thời uốn nắn từng động tác kỹ thuật, chiến thuật.</p>
    <blockquote>"Mỗi cán bộ, chiến sĩ Sư đoàn 5 phải không ngừng rèn luyện bản lĩnh chính trị vững vàng, làm chủ vũ khí trang bị, sẵn sàng nhận và hoàn thành xuất sắc mọi nhiệm vụ được giao."</blockquote>
    <h3>Kết quả nổi bật và phương hướng thời gian tới</h3>
    <ul>
      <li>100% nội dung, chương trình đạt yêu cầu, trong đó tỷ lệ khá, giỏi tăng so với cùng kỳ năm trước.</li>
      <li>Duy trì nghiêm chế độ trực ban, trực chiến, bảo đảm an toàn tuyệt đối về người và vũ khí trang bị.</li>
      <li>Đẩy mạnh ứng dụng công nghệ thông tin và chuyển đổi số trong quản lý, điều hành trên mạng LAN nội bộ.</li>
    </ul>
    <p>Thời gian tới, Sư đoàn tiếp tục nhân rộng các mô hình hay, cách làm sáng tạo, phát huy tinh thần đoàn kết, tự lực, tự cường, quyết tâm xây dựng đơn vị vững mạnh toàn diện "Mẫu mực, tiêu biểu".</p>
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
        'Nâng cao chất lượng huấn luyện làm chủ vũ khí trang bị mới, sát thực tế chiến đấu tại Sư đoàn 5',
        'nang-cao-chat-luong-huan-luyen-lam-chu-vu-khi-trang-bi-moi',
        'Các phân đội binh chủng và bộ binh Sư đoàn 5 tập trung huấn luyện chuyên sâu, tăng cường luyện tập ban đêm và cơ động đường dài.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        NEWS_IMAGES.training,
        '2026-12-11T14:20:00+07:00',
        842
      ),
      makeArticle(
        402,
        'Trung đoàn 271 tổ chức kiểm tra bắn đạn thật súng tiểu liên STV-380 đạt kết quả giỏi',
        'trung-doan-271-kiem-tra-ban-dan-that-stv-380-dat-gioi',
        '100% chiến sĩ nắm chắc yếu lĩnh động tác, bình tĩnh tự tin tiêu diệt mục tiêu ngay loạt bắn đầu tiên.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        NEWS_IMAGES.featuredSub1,
        '2026-12-10T16:10:00+07:00',
        615
      ),
      makeArticle(
        403,
        'Quân khu 7 kiểm tra toàn diện công tác xây dựng chính quy, quản lý kỷ luật tại Sư đoàn 5',
        'quan-khu-7-kiem-tra-xay-dung-chinh-quy-su-doan-5',
        'Đoàn công tác đánh giá cao tinh thần chủ động, nền nếp chính quy và cảnh quan doanh trại xanh - sạch - đẹp của các đơn vị.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        NEWS_IMAGES.featuredMain,
        '2026-12-09T11:30:00+07:00',
        530
      ),
      makeArticle(
        404,
        'Hội thao thể dục thể thao quốc phòng cấp Sư đoàn: Nhiều kỷ lục mới được xác lập',
        'hoi-thao-the-duc-the-thao-quoc-phong-cap-su-doan',
        'Các đoàn vận động viên thi đấu sôi nổi ở nội dung 4 môn quân sự phối hợp, bơi vũ trang và vượt vật cản K91.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        NEWS_IMAGES.training,
        '2026-12-08T09:45:00+07:00',
        489
      ),
      makeArticle(
        405,
        'Đảng ủy Sư đoàn 5 tổ chức sinh hoạt chuyên đề nâng cao chất lượng xây dựng "Chi bộ bốn tốt"',
        'dang-uy-su-doan-5-sinh-hoat-chuyen-de-chi-bo-bon-tot',
        'Hội nghị đánh giá toàn diện năng lực lãnh đạo, sức chiến đấu của các tổ chức cơ sở đảng.',
        1,
        'Tin tức Quân khu & Sư đoàn',
        'tin-tuc-quan-khu-su-doan',
        NEWS_IMAGES.party,
        '2026-12-07T08:15:00+07:00',
        412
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
        'Toàn quân đẩy mạnh xây dựng Quân đội tinh, gọn, mạnh, tiến lên hiện đại đáp ứng yêu cầu bảo vệ Tổ quốc',
        'toan-quan-xay-dung-quan-doi-tinh-gon-manh-hien-dai',
        'Các cơ quan, đơn vị toàn quân tập trung đột phá nâng cao chất lượng huấn luyện, làm chủ trang bị kỹ thuật công nghệ cao.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        NEWS_IMAGES.party,
        '2026-12-11T10:30:00+07:00',
        790
      ),
      makeArticle(
        502,
        'Bộ Quốc phòng tổng kết phong trào thi đua Quyết thắng và biểu dương các điển hình tiên tiến',
        'bo-quoc-phong-tong-ket-phong-trao-thi-dua-quyet-thang',
        'Nhiều mô hình sáng tạo trong huấn luyện, nghiên cứu khoa học quân sự và công tác dân vận được nhân rộng toàn quân.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        NEWS_IMAGES.featuredMain,
        '2026-12-10T14:00:00+07:00',
        618
      ),
      makeArticle(
        503,
        'Phát huy vai trò lực lượng công nghiệp quốc phòng tự chủ nghiên cứu, sản xuất trang bị mới',
        'cong-nghiep-quoc-phong-tu-chu-nghien-cuu-trang-bi-moi',
        'Nhiều sản phẩm khí tài, thông tin liên lạc quân sự do Việt Nam chế tạo đạt tiêu chuẩn kỹ thuật cao.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        NEWS_IMAGES.logistics,
        '2026-12-09T09:15:00+07:00',
        540
      ),
      makeArticle(
        504,
        'Tăng cường công tác đối ngoại quốc phòng, góp phần giữ vững môi trường hòa bình, ổn định',
        'tang-cuong-cong-tac-doi-ngoai-quoc-phong-hoa-binh',
        'Hoạt động hợp tác quốc phòng song phương và đa phương tiếp tục đi vào chiều sâu, thực chất và hiệu quả.',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        NEWS_IMAGES.training,
        '2026-12-08T15:40:00+07:00',
        466
      ),
      makeArticle(
        505,
        'Các học viện, nhà trường Quân đội đổi mới chương trình đào tạo gắn với thực tiễn đơn vị cơ sở',
        'hoc-vien-nha-truong-quan-doi-doi-moi-dao-tao',
        'Thực hiện phương châm "Chất lượng đào tạo của nhà trường là khả năng sẵn sàng chiến đấu của đơn vị".',
        22,
        'Tin tức Quân đội',
        'tin-tuc-quan-doi',
        NEWS_IMAGES.featuredSub2,
        '2026-12-06T10:00:00+07:00',
        432
      ),
    ],
  },
  {
    category: {
      id: 23,
      name: 'Tin thế giới',
      slug: 'tin-the-gioi',
      description: 'Tình hình an ninh, quốc phòng và thời sự quốc tế nổi bật.',
      parent_id: null,
      sort_order: 3,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        601,
        'Xu hướng ứng dụng trí tuệ nhân tạo và hệ thống không người lái trong tác chiến hiện đại',
        'xu-huong-ung-dung-ai-he-thong-khong-nguoi-lai-tac-chien',
        'Nhiều quốc gia đẩy mạnh đầu tư công nghệ trinh sát tự động, tác chiến điện tử và phòng thủ không gian mạng.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        NEWS_IMAGES.media3,
        '2026-12-11T08:40:00+07:00',
        672
      ),
      makeArticle(
        602,
        'Hội nghị Bộ trưởng Quốc phòng ASEAN tăng cường hợp tác bảo đảm an ninh hàng hải khu vực',
        'hoi-nghi-bo-truong-quoc-phong-asean-an-ninh-hang-hai',
        'Các nước nhấn mạnh vai trò trung tâm của ASEAN trong duy trì hòa bình, ổn định và hợp tác thực chất.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        NEWS_IMAGES.featuredMain,
        '2026-12-09T16:20:00+07:00',
        503
      ),
      makeArticle(
        603,
        'Diễn biến mới về an ninh mạng toàn cầu và bài học bảo vệ hạ tầng thông tin trọng yếu',
        'dien-bien-an-ninh-mang-toan-cau-bao-ve-ha-tang',
        'Các chuyên gia nhấn mạnh yêu cầu cô lập mạng nội bộ và nâng cao nhận thức an toàn thông tin cho nhân sự.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        NEWS_IMAGES.featuredSub2,
        '2026-12-08T13:10:00+07:00',
        429
      ),
      makeArticle(
        604,
        'Liên hợp quốc đánh giá cao đóng góp của lực lượng gìn giữ hòa bình Việt Nam tại các phái bộ',
        'lhq-danh-gia-cao-luc-luong-gin-giu-hoa-binh-viet-nam',
        'Đội Công binh và Bệnh viện dã chiến cấp 2 của Việt Nam để lại ấn tượng tốt đẹp với bạn bè quốc tế.',
        23,
        'Tin thế giới',
        'tin-the-gioi',
        NEWS_IMAGES.logistics,
        '2026-12-07T10:30:00+07:00',
        388
      ),
    ],
  },
  {
    category: {
      id: 24,
      name: 'Tin tức trong nước',
      slug: 'tin-trong-nuoc',
      description: 'Tin tức chính trị, kinh tế - xã hội, quốc phòng - an ninh trong nước.',
      parent_id: null,
      sort_order: 4,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        651,
        'Kinh tế - xã hội năm 2026 đạt nhiều kết quả tích cực, quốc phòng - an ninh tiếp tục được giữ vững',
        'kinh-te-xa-hoi-2026-dat-ket-qua-tich-cuc-quoc-phong-vung-chac',
        'Các địa phương đẩy mạnh giải ngân đầu tư công, phát triển hạ tầng số và chăm lo an sinh xã hội bền vững.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        NEWS_IMAGES.logistics,
        '2026-12-11T09:15:00+07:00',
        625
      ),
      makeArticle(
        652,
        'Tây Ninh phối hợp chặt chẽ với các đơn vị Quân khu 7 xây dựng khu vực phòng thủ vững chắc',
        'tay-ninh-phoi-hop-quan-khu-7-xay-dung-khu-vuc-phong-thu',
        'Gắn phát triển kinh tế biên mậu với củng cố thế trận quốc phòng toàn dân và an ninh nhân dân.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        NEWS_IMAGES.featuredSub1,
        '2026-12-10T11:20:00+07:00',
        478
      ),
      makeArticle(
        653,
        'Đẩy mạnh cải cách thủ tục hành chính và cung cấp dịch vụ công trực tuyến toàn trình trên cả nước',
        'day-manh-cai-cach-thu-tuc-hanh-chinh-dich-vu-cong-truc-tuyen',
        'Tỷ lệ hồ sơ xử lý trên môi trường số tăng mạnh, tiết kiệm thời gian và chi phí cho người dân, tổ chức.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        NEWS_IMAGES.featuredSub2,
        '2026-12-08T14:45:00+07:00',
        410
      ),
      makeArticle(
        654,
        'Các hoạt động đền ơn đáp nghĩa, chăm lo gia đình chính sách dịp kỷ niệm Ngày thành lập QĐND Việt Nam',
        'hoat-dong-den-on-dap-nghia-ngay-thanh-lap-qdnd-viet-nam',
        'Nhiều công trình nhà tình nghĩa, khám chữa bệnh miễn phí được triển khai sâu rộng tại các địa phương.',
        24,
        'Tin tức trong nước',
        'tin-trong-nuoc',
        NEWS_IMAGES.party,
        '2026-12-06T08:30:00+07:00',
        395
      ),
    ],
  },
  {
    category: {
      id: 41,
      name: 'Chuyển đổi số & Bình dân học vụ số',
      slug: 'binh-dan-hoc-vu-so',
      description: 'Phổ cập kỹ năng số, khoa học công nghệ và đổi mới sáng tạo trong Sư đoàn.',
      parent_id: null,
      sort_order: 5,
      show_on_home: true,
    },
    articles: [
      makeArticle(
        681,
        'Sư đoàn 5 xây dựng hệ sinh thái phần mềm nội bộ đồng bộ phục vụ chỉ huy, huấn luyện và quản lý',
        'su-doan-5-xay-dung-he-sinh-thai-phan-mem-noi-bo-dong-bo',
        'Kết nối liền mạch Cổng thông tin điện tử, Báo ban ngày, Thư viện số, Mã QR và Thi trắc nghiệm trên mạng LAN bảo mật.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        NEWS_IMAGES.featuredSub2,
        '2026-12-11T13:00:00+07:00',
        735
      ),
      makeArticle(
        682,
        '100% đại đội, tiểu đoàn thành lập Tổ hướng dẫn kỹ năng số cho chiến sĩ trẻ',
        'thanh-lap-to-huong-dan-ky-nang-so-cho-chien-si-tre',
        'Phổ cập nhanh thao tác tra cứu tài liệu, học tập chính trị trực tuyến và thực hành thi trắc nghiệm nội bộ.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        NEWS_IMAGES.media3,
        '2026-12-10T10:15:00+07:00',
        512
      ),
      makeArticle(
        683,
        'Ứng dụng mã QR trong quản lý vũ khí trang bị, giáo án huấn luyện và trực quan sinh động doanh trại',
        'ung-dung-ma-qr-quan-ly-vu-khi-giao-an-huan-luyen',
        'Cán bộ, chiến sĩ dễ dàng tra cứu thông số kỹ thuật, quy trình bảo quản ngay tại nhà kho, phòng học chuyên dùng.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        NEWS_IMAGES.training,
        '2026-12-09T08:40:00+07:00',
        468
      ),
      makeArticle(
        684,
        'Bảo đảm tuyệt đối an toàn, an ninh thông tin trên mạng truyền số liệu quân sự',
        'bao-dam-tuyet-doi-an-toan-an-ninh-thong-tin-mang-quan-su',
        'Duy trì nghiêm quy chế quản lý thiết bị đầu cuối, sao lưu dữ liệu định kỳ và kiểm tra an toàn hệ thống.',
        41,
        'Bình dân học vụ số',
        'binh-dan-hoc-vu-so',
        NEWS_IMAGES.featuredMain,
        '2026-12-07T15:10:00+07:00',
        421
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
    NEWS_IMAGES.featuredMain,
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
    NEWS_IMAGES.featuredSub2,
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
    NEWS_IMAGES.training,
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
    NEWS_IMAGES.featuredMain,
    '2026-12-09T17:00:00+07:00',
    380,
    'Trực ban Tác chiến',
    true
  ),
];

export interface UnitIntroContent {
  slug: string;
  name: string;
  short_label: string;
  founded_date: string;
  tradition: string;
  summary: string;
  highlights: string[];
  body_html: string;
}

export const MOCK_UNIT_INTROS: UnitIntroContent[] = [
  {
    slug: 'lich-su-su-doan-5',
    name: 'Lịch sử truyền thống Sư đoàn Bộ binh 5',
    short_label: 'Sư đoàn 5',
    founded_date: '23/11/1965',
    tradition: 'Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù',
    summary:
      'Sư đoàn Bộ binh 5 (Quân khu 7) là một trong những sư đoàn chủ lực đầu tiên trên chiến trường miền Đông Nam Bộ, hai lần vinh dự được Đảng, Nhà nước phong tặng danh hiệu Anh hùng Lực lượng vũ trang nhân dân.',
    highlights: [
      'Thành lập ngày 23/11/1965 tại vùng căn cứ miền Đông Nam Bộ.',
      'Hai lần được phong tặng danh hiệu Anh hùng Lực lượng vũ trang nhân dân.',
      'Tham gia nhiều chiến dịch lịch sử: Tổng tiến công Mậu Thân 1968, Chiến dịch Nguyễn Huệ, Chiến dịch Hồ Chí Minh 1975 và nhiệm vụ quốc tế cao cả.',
      'Hiện nay là đơn vị chủ lực đủ quân trọng điểm của Quân khu 7, tiên phong trong huấn luyện, SSCĐ và chuyển đổi số.',
    ],
    body_html: `
      <p>Ngày 23 tháng 11 năm 1965, giữa lúc cuộc kháng chiến chống Mỹ, cứu nước bước vào giai đoạn quyết liệt, Sư đoàn Bộ binh 5 chính thức được thành lập tại miền Đông Nam Bộ. Sự ra đời của Sư đoàn đánh dấu bước phát triển vượt bậc của bộ đội chủ lực miền trong thế trận chiến tranh nhân dân.</p>
      <h2>Những mốc son lịch sử hào hùng</h2>
      <p>Trải qua 61 năm xây dựng, chiến đấu và trưởng thành (23/11/1965 – 23/11/2026), các thế hệ cán bộ, chiến sĩ Sư đoàn 5 đã vượt qua muôn vàn gian khổ, hy sinh, lập nên những chiến công vang dội trên khắp các chiến trường miền Đông Nam Bộ, góp phần quan trọng giải phóng hoàn toàn miền Nam, thống nhất đất nước và làm tròn nghĩa vụ quốc tế vẻ vang.</p>
      <h2>Xây dựng Sư đoàn vững mạnh toàn diện trong thời kỳ mới</h2>
      <p>Bước vào giai đoạn mới, Đảng ủy, Chỉ huy Sư đoàn 5 tập trung lãnh đạo nâng cao chất lượng tổng hợp và sức mạnh chiến đấu; huấn luyện sát thực tế, làm chủ vũ khí trang bị hiện đại; xây dựng chính quy, rèn luyện kỷ luật nghiêm minh và đi đầu trong ứng dụng công nghệ thông tin, chuyển đổi số nội bộ.</p>
    `,
  },
  {
    slug: 'trung-doan-4',
    name: 'Giới thiệu Trung đoàn Bộ binh 4',
    short_label: 'Trung đoàn 4',
    founded_date: '02/02/1965',
    tradition: 'Đoàn kết, kiên cường, cơ động, quyết thắng',
    summary:
      'Trung đoàn Bộ binh 4 là đơn vị giàu truyền thống chiến đấu của Sư đoàn 5, nhiều năm liền hoàn thành xuất sắc nhiệm vụ huấn luyện, diễn tập bắn đạn thật và xây dựng đơn vị điểm về chính quy.',
    highlights: [
      'Đơn vị Anh hùng Lực lượng vũ trang nhân dân.',
      'Nhiều năm liền đạt danh hiệu Đơn vị Huấn luyện giỏi cấp Bộ Quốc phòng.',
      'Điểm sáng trong phong trào sáng kiến cải tiến mô hình học cụ và chuyển đổi số cấp trung đoàn.',
    ],
    body_html: `
      <p>Trung đoàn Bộ binh 4 là một trong những trung đoàn chủ lực nòng cốt của Sư đoàn 5, Quân khu 7. Trong suốt chiều dài lịch sử, Trung đoàn luôn hoàn thành xuất sắc mọi nhiệm vụ chiến đấu, huấn luyện và công tác dân vận trên địa bàn đóng quân.</p>
      <h2>Thành tích nổi bật</h2>
      <p>Phát huy truyền thống anh hùng, cán bộ, chiến sĩ Trung đoàn 4 luôn duy trì nghiêm chế độ trực sẵn sàng chiến đấu, tổ chức diễn tập vòng tổng hợp có bắn đạn thật đạt giỏi, bảo đảm an toàn tuyệt đối về người và vũ khí trang bị.</p>
    `,
  },
  {
    slug: 'trung-doan-5',
    name: 'Giới thiệu Trung đoàn Bộ binh 5',
    short_label: 'Trung đoàn 5',
    founded_date: '31/05/1965',
    tradition: 'Trung dũng, kiên cường, tự lực, tự cường, đánh thắng mọi kẻ thù',
    summary:
      'Trung đoàn Bộ binh 5 (Đoàn Đồng Nai) là đơn vị chủ lực có bề dày chiến công, luôn giữ vững kỷ luật nghiêm, chất lượng huấn luyện thực chất và đời sống văn hóa doanh trại xanh - sạch - đẹp.',
    highlights: [
      'Đơn vị Anh hùng Lực lượng vũ trang nhân dân.',
      'Luôn dẫn đầu phong trào thi đua Quyết thắng và hội thi sáng kiến kỹ thuật của Sư đoàn.',
      'Thực hiện tốt công tác tăng gia sản xuất, chăm lo đời sống vật chất, tinh thần bộ đội.',
    ],
    body_html: `
      <p>Trung đoàn Bộ binh 5 có bề dày truyền thống gắn liền với những chiến dịch lớn trên chiến trường miền Đông Nam Bộ. Kế thừa và phát huy truyền thống đó, Trung đoàn không ngừng đổi mới phương pháp huấn luyện, nâng cao trình độ hiệp đồng tác chiến của các phân đội.</p>
      <h2>Điểm sáng xây dựng đơn vị vững mạnh toàn diện</h2>
      <p>Nhiều năm liền Trung đoàn 5 được Bộ Tư lệnh Quân khu 7 tặng Cờ thi đua xuất sắc, là đơn vị tiêu biểu về xây dựng cảnh quan doanh trại chính quy và quản lý kỷ luật bộ đội.</p>
    `,
  },
  {
    slug: 'trung-doan-271',
    name: 'Giới thiệu Trung đoàn Bộ binh 271',
    short_label: 'Trung đoàn 271',
    founded_date: '07/09/1971',
    tradition: 'Đoàn kết, anh dũng, cơ động, quyết thắng',
    summary:
      'Trung đoàn Bộ binh 271 là đơn vị chủ lực năng động, giàu sức trẻ của Sư đoàn 5, nổi bật với thành tích huấn luyện kỹ chiến thuật bộ binh, hành quân dã ngoại kết hợp làm công tác dân vận giúp nhân dân.',
    highlights: [
      'Đơn vị Anh hùng Lực lượng vũ trang nhân dân.',
      'Hoàn thành xuất sắc nhiệm vụ huấn luyện chiến sĩ mới và diễn tập chiến thuật các cấp.',
      'Gắn bó máu thịt với nhân dân địa phương trong công tác dân vận và phòng chống thiên tai.',
    ],
    body_html: `
      <p>Được thành lập trong khói lửa kháng chiến, Trung đoàn Bộ binh 271 đã cùng các đơn vị bạn trong đội hình Sư đoàn 5 lập nên nhiều chiến công xuất sắc. Ngày nay, Trung đoàn tiếp tục khẳng định vị thế là một trong những đơn vị huấn luyện nòng cốt của Sư đoàn.</p>
      <h2>Tỏa sáng phẩm chất Bộ đội Cụ Hồ</h2>
      <p>Bên cạnh nhiệm vụ huấn luyện, sẵn sàng chiến đấu, cán bộ, chiến sĩ Trung đoàn 271 luôn xung kích giúp nhân dân khắc phục hậu quả thiên tai, xây dựng nông thôn mới, thắt chặt tình đoàn kết quân dân bền chặt.</p>
    `,
  },
];
