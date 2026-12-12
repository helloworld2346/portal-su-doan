import React from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';

/**
 * Compact vertical Event & Campaign Banners designed to stack neatly in the right sidebar column.
 */
export const EventBannersStrip: React.FC = () => {
  return (
    <section aria-label="Sự kiện và chuyên đề nổi bật" className="mt-5">
      {/* Banner 1: Kỷ niệm 61 năm Ngày truyền thống Sư đoàn 5 */}
      <Link
        to="/gioi-thieu/lich-su-su-doan-5"
        style={{
          background:
            'linear-gradient(145deg, #8F1D1D 0%, #6D1212 58%, #4A0A0A 100%)',
        }}
        className="group relative block rounded-md overflow-hidden shadow-sm hover:shadow-md border border-[#C99A49]/40 p-5 mb-4 text-white transition-all hover:-translate-y-0.5"
      >
        <img
          src="/login-bg-dongson.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-12 -bottom-14 w-48 max-w-none opacity-[0.22] transition-transform duration-500 group-hover:scale-105"
        />
        <div className="relative z-10">
          <div className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#F6E05E]">
            23/11/1965 – 23/11/2026
          </div>
          <h3 className="mt-1.5 font-serif text-[17px] font-black text-white leading-snug">
            Kỷ niệm 61 năm Ngày truyền thống Sư đoàn 5
          </h3>
          <p className="mt-1.5 text-[12px] text-white/85 leading-relaxed">
            Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù.
          </p>
          <div className="mt-3 inline-flex items-center text-xs font-bold text-[#F6E05E] group-hover:underline">
            <span>Tìm hiểu lịch sử</span>
            <LuArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>
      </Link>

      {/* Banner 2: Phong trào Bình dân học vụ số & Chuyển đổi số */}
      <Link
        to="/chuyen-muc/binh-dan-hoc-vu-so"
        className="group tech-circuit-bg relative block rounded-md overflow-hidden shadow-sm hover:shadow-md border border-white/15 p-5 text-white transition-all hover:-translate-y-0.5"
      >
        <div className="relative z-10">
          <div className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-accent">
            Chuyển đổi số • 2026
          </div>
          <h3 className="mt-1.5 font-serif text-[17px] font-black text-white leading-snug">
            Phong trào &ldquo;Bình dân học vụ số&rdquo;
          </h3>
          <p className="mt-1.5 text-[12px] text-white/85 leading-relaxed">
            Phổ cập kỹ năng số, khai thác hiệu quả thư viện điện tử và bảo đảm an toàn mạng LAN quân sự.
          </p>
          <div className="mt-3 inline-flex items-center text-xs font-bold text-accent group-hover:underline">
            <span>Xem chuyên mục</span>
            <LuArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>
      </Link>
    </section>
  );
};
