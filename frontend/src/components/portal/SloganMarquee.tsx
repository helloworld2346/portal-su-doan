import React, { useEffect, useMemo, useState } from "react";
import { LuClock } from "react-icons/lu";
import { formatCurrentVietnameseDateTime } from "../../utils/format";

interface SloganMarqueeProps {
  slogan: string;
}

export const SloganMarquee: React.FC<SloganMarqueeProps> = ({ slogan }) => {
  const [dateTimeText, setDateTimeText] = useState<string>(() =>
    formatCurrentVietnameseDateTime(),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDateTimeText(formatCurrentVietnameseDateTime());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  // Split slogan by ★, •, or | so text renders in crisp red and star separators in gold
  const segments = useMemo(
    () =>
      slogan
        .split(/[★•|]/)
        .map((part) => part.trim())
        .filter(Boolean),
    [slogan],
  );

  const renderSegments = (keyPrefix: string) => (
    <span className="inline-flex items-center pr-12">
      {segments.map((text, idx) => (
        <React.Fragment key={`${keyPrefix}-${idx}`}>
          <span className="text-[#C81E1E] font-bold">{text}</span>
          <span
            aria-hidden="true"
            className="mx-4 text-[#EAB308] text-lg leading-none pb-1"
          >
            ★
          </span>
        </React.Fragment>
      ))}
    </span>
  );

  return (
    <div className="bg-white border-b border-border-subtle">
      <div className="portal-container mx-auto px-4 h-9 flex items-center justify-between">
        {/* Left: Marquee (red text + gold star separators, soft fade on right edge) */}
        <div className="relative flex-1 min-w-0 pr-4">
          <div className="marquee-wrapper w-full">
            <div className="marquee-track text-[12.5px] tracking-wide">
              {renderSegments("a")}
              <span aria-hidden="true">{renderSegments("b")}</span>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-4 bottom-0 w-14"
            style={{
              background:
                "linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.92) 70%, #ffffff 100%)",
            }}
          />
        </div>

        {/* Right: Current Vietnamese Date & Time */}
        <div className="flex-shrink-0 flex items-center pl-4 border-l border-border-subtle text-[12px] font-medium text-ink-muted">
          <LuClock className="w-3.5 h-3.5 text-primary mr-1.5 flex-shrink-0" />
          <span className="tabular-nums whitespace-nowrap">{dateTimeText}</span>
        </div>
      </div>
    </div>
  );
};
