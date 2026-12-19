import React from "react";
import { LuBookOpen } from "react-icons/lu";
import { Article, BacTeachingItem } from "../../types";
import { useAppStore } from "../../context/AppStoreContext";

interface NoticesBoxProps {
  notices: Article[];
}

export const DEFAULT_BAC_TEACHINGS: BacTeachingItem[] = [
  {
    date_label: "18/12",
    quote:
      "Quân đội ta trung với Đảng, hiếu với dân, sẵn sàng chiến đấu hy sinh vì độc lập, tự do của Tổ quốc, vì chủ nghĩa xã hội. Nhiệm vụ nào cũng hoàn thành, khó khăn nào cũng vượt qua, kẻ thù nào cũng đánh thắng.",
    source: "Thư chúc mừng nhân kỷ niệm 20 năm thành lập QĐND Việt Nam (1964)",
  },
  {
    date_label: "19/12",
    quote:
      "Không! Chúng ta thà hy sinh tất cả, chứ nhất định không chịu mất nước, nhất định không chịu làm nô lệ.",
    source: "Lời kêu gọi Toàn quốc kháng chiến (19/12/1946)",
  },
  {
    date_label: "22/12",
    quote:
      "Vì nhân dân quên mình, vì nhân dân hy sinh, anh em hãy xứng đáng với danh hiệu Bộ đội Cụ Hồ.",
    source: "Huấn thị đối với Quân đội nhân dân Việt Nam",
  },
  {
    date_label: "03/02",
    quote:
      "Đoàn kết là sức mạnh vô địch của chúng ta. Đoàn kết trong Đảng, đoàn kết trong quân đội, đoàn kết quân dân như cá với nước.",
    source: "Hồ Chí Minh toàn tập",
  },
  {
    date_label: "19/05",
    quote:
      "Cán bộ là cái gốc của mọi công việc. Muôn việc thành công hoặc thất bại, đều do cán bộ tốt hoặc kém.",
    source: "Sửa đổi lối làm việc",
  },
  {
    date_label: "02/09",
    quote:
      "Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do, độc lập.",
    source: "Tuyên ngôn Độc lập (02/09/1945)",
  },
  {
    date_label: "Hằng ngày",
    quote:
      "Một tấm gương sống còn có giá trị hơn một trăm bài diễn văn tuyên truyền.",
    source: "Hồ Chí Minh toàn tập",
  },
  {
    date_label: "Hằng ngày",
    quote:
      "Thi đua là yêu nước, yêu nước thì phải thi đua. Và những người thi đua là những người yêu nước nhất.",
    source: "Lời kêu gọi Thi đua ái quốc",
  },
  {
    date_label: "Hằng ngày",
    quote:
      "Phải giữ gìn kỷ luật cho nghiêm, phải thương yêu nhau như anh em ruột thịt, phải kính trọng nhân dân, giúp đỡ nhân dân.",
    source: "Mười lời thề danh dự & Huấn thị Quân đội",
  },
];

function getTodayTeaching(list: BacTeachingItem[]): {
  day: string;
  month: string;
  teaching: BacTeachingItem;
} {
  const sourceList = list.length > 0 ? list : DEFAULT_BAC_TEACHINGS;
  const now = new Date();
  const dd = now.getDate() < 10 ? `0${now.getDate()}` : `${now.getDate()}`;
  const mmNum = now.getMonth() + 1;
  const mm = mmNum < 10 ? `0${mmNum}` : `${mmNum}`;
  const key = `${dd}/${mm}`;

  const exact = sourceList.find((t) => t.date_label === key);
  if (exact) {
    return { day: dd, month: `${mmNum}`, teaching: exact };
  }
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const picked = sourceList[dayOfYear % sourceList.length];
  return { day: dd, month: `${mmNum}`, teaching: picked };
}

/**
 * Daily "Lời Bác dạy ngày này năm xưa" card with centered medallion portrait.
 */
export const NoticesBox: React.FC<NoticesBoxProps> = () => {
  const { homeData } = useAppStore();
  const list = homeData.settings?.bac_teachings || [];
  const { day, month, teaching } = getTodayTeaching(list);

  return (
    <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between bg-primary-dark text-white">
        <div className="flex items-center mr-2">
          <LuBookOpen className="w-4 h-4 text-sky-200 mr-2 flex-shrink-0" />
          <h2 className="text-[12.5px] font-bold uppercase tracking-wide text-white leading-snug">
            Lời Bác dạy ngày này năm xưa
          </h2>
        </div>
        <span className="px-2 py-0.5 rounded bg-white/15 text-white text-[10px] font-bold uppercase tracking-wider flex-shrink-0">
          {day}/T{month}
        </span>
      </div>

      {/* Subtle Top Gradient Strip + Overlapping Circular Portrait */}
      <div
        className="h-12 w-full"
        style={{
          background: "linear-gradient(135deg, #165B73 0%, #2596BE 100%)",
        }}
      />

      <div className="px-5 pb-5 flex-1 flex flex-col justify-between bg-white text-center">
        <div>
          <div className="-mt-11 mb-2.5 flex justify-center">
            <div className="w-[88px] h-[88px] rounded-full overflow-hidden border-[3px] border-white ring-2 ring-primary/30 shadow-md bg-page-bg">
              <img
                src="/images/bac-ho.jpg"
                alt="Chủ tịch Hồ Chí Minh"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <h3 className="text-[14px] font-bold text-primary-dark">
            Chủ tịch Hồ Chí Minh
          </h3>
          <div className="text-[11px] font-semibold text-primary mt-0.5 mb-3">
            Ngày {day} tháng {month}
          </div>

          <blockquote className="text-[13.5px] leading-relaxed text-ink font-serif italic px-3 py-3 bg-page-bg/80 rounded-lg border border-border-subtle/60">
            “{teaching.quote}”
          </blockquote>
        </div>

        <div className="mt-4 pt-3 border-t border-border-subtle/70 text-[11.5px] text-ink-muted leading-snug">
          <span className="font-medium">— {teaching.source}</span>
        </div>
      </div>
    </section>
  );
};
