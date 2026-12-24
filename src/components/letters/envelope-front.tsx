import { useId } from "react";
import { cn } from "cn";

import { getProvinceStamp } from "@/components/letters/province-stamps";
import { getMoodWax } from "@/components/mood-diary/wax-seal";
import type { Mood } from "@/features/diary/types/mood.types";
import { formatDate } from "@/lib/date";

const RULED_LINES =
  "bg-[repeating-linear-gradient(to_bottom,transparent_0_8.2cqi,color-mix(in_srgb,var(--foreground)_45%,transparent)_8.2cqi_8.5cqi)]";

function PostalBoxes() {
  return (
    <g fill="none" stroke="var(--airmail-red)" strokeWidth="4">
      {Array.from({ length: 5 }, (_, index) => (
        <rect key={index} x={66 + index * 46} y="66" width="34" height="42" rx="3" />
      ))}
    </g>
  );
}

function Stamp({ mood }: { mood: Mood | null }) {
  const { color, motif } = getMoodWax(mood);

  return (
    <g transform="rotate(2 860 160)">
      <rect
        x="782"
        y="66"
        width="152"
        height="184"
        fill="#fbf5e6"
        className="[filter:drop-shadow(0_3px_3px_var(--shade-strong))]"
      />
      <rect x="782" y="66" width="152" height="184" fill="none" stroke="var(--envelope)" strokeWidth="10" strokeDasharray="0 16.8" strokeLinecap="round" />
      <rect x="797" y="81" width="122" height="154" fill={color} />
      <g transform="translate(804 86) scale(1.08)" fill="#fbf5e6" stroke="#fbf5e6" opacity="0.92">
        {motif}
      </g>
      <text x="858" y="221" textAnchor="middle" className="font-sans text-[17px] font-bold tracking-[0.12em]" fill="#fbf5e6">
        MOOD
      </text>
    </g>
  );
}

function PlaceStamp({ place }: { place: string }) {
  const stamp = getProvinceStamp(place);
  if (!stamp) return null;

  return (
    <g transform="rotate(-2 703 156)">
      <rect x="632" y="70" width="142" height="172" fill="#fbf5e6" className="[filter:drop-shadow(0_3px_3px_var(--shade-strong))]" />
      <rect x="632" y="70" width="142" height="172" fill="none" stroke="var(--envelope)" strokeWidth="9" strokeDasharray="0 15.7" strokeLinecap="round" />
      <g
        transform="translate(646 82) scale(1.14 1.2)"
        color={stamp.ink}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {stamp.drawing}
      </g>
    </g>
  );
}

function Postmark({ date, place }: { date: Date; place?: string | null }) {
  const id = useId();
  const besideTwoStamps = getProvinceStamp(place) !== undefined;

  return (
    <g fill="none" stroke="var(--postmark)" strokeWidth="4" transform="rotate(-9 690 170)">
      <path d="M778 132q22-14 44 0t44 0 44 0M784 160q22-14 44 0t44 0 44 0M784 188q22-14 44 0t44 0 44 0M776 216q22-14 44 0t44 0 44 0" />
      <g transform={`translate(${besideTwoStamps ? 533 : 667} 170) scale(1.3)`}>
        <circle r="82" strokeWidth="3.2" />
        <circle r="51" strokeWidth="2" />
        <path id={id} d="M-47.5 38.6a60 60 0 1 1 95 0" stroke="none" />
        <g fill="var(--postmark)" stroke="none" textAnchor="middle" className="font-sans font-bold">
          <text className={cn("text-[16.5px] uppercase", (place?.length ?? 0) > 13 ? "tracking-[0.04em]" : "tracking-[0.12em]")}>
            <textPath href={`#${id}`} startOffset="50%">
              {place ?? "Mood Diary"}
            </textPath>
          </text>
          <text y="-2" className="text-[23px] uppercase">
            {formatDate(date, "shortMonthDay")}
          </text>
          <text y="24" className="text-[23px]">
            {date.getFullYear()}
          </text>
        </g>
      </g>
    </g>
  );
}

function AirmailLabel() {
  return (
    <g transform="rotate(-1.5 190 590)">
      <rect x="66" y="556" width="252" height="74" rx="4" fill="var(--airmail-black)" />
      <g fill="#fbf5e6" textAnchor="middle" className="font-sans font-bold italic">
        <text x="192" y="588" className="text-[27px] tracking-[0.06em]">
          BY AIR MAIL
        </text>
        <text x="192" y="615" className="text-[20px] tracking-[0.12em]">
          PAR AVION
        </text>
      </g>
    </g>
  );
}

interface EnvelopeFrontProps {
  mood: Mood | null;
  address: string;
  from?: string;
  postedOn?: Date;
  postedFrom?: string | null;
}

/** The addressed side of a kraft airmail envelope. The stamp shows the mood the letter was written in. */
export function EnvelopeFront({ mood, address, from, postedOn, postedFrom }: EnvelopeFrontProps) {
  return (
    <div className="airmail-stripes absolute inset-0 rounded-[1.2cqi]">
      <div className="paper-grain absolute inset-[2.4cqi] bg-envelope">
        <span className="absolute inset-0 bg-linear-to-br from-(--gleam) via-transparent to-(--shade)" />
      </div>

      <svg viewBox="0 0 1000 700" className="absolute inset-0 size-full">
        <PostalBoxes />
        <text x="62" y="196" className="font-signature text-[100px]" fill="var(--foreground)">
          Mood Diary
        </text>
        <Stamp mood={mood} />
        {postedFrom && <PlaceStamp place={postedFrom} />}
        {postedOn && <Postmark date={postedOn} place={postedFrom} />}
        <AirmailLabel />
      </svg>

      {from && (
        <span
          className={cn(
            "absolute top-[32%] left-[6.6%] truncate font-hand text-[4.6cqi] leading-[1.55] text-foreground",
            getProvinceStamp(postedFrom) ? "max-w-[36%]" : "max-w-[48%]",
          )}
        >
          {from}
        </span>
      )}

      <span className={cn("absolute top-[49%] left-[41%] block h-[25.5cqi] w-[52%] text-left", RULED_LINES)}>
        <span className="line-clamp-3 font-hand text-[6cqi] leading-[8.5cqi] text-foreground [overflow-wrap:anywhere]">
          {address}
        </span>
      </span>
    </div>
  );
}
