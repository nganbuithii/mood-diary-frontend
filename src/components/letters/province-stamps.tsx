import type { ReactNode } from "react";

import type { Province } from "@/features/letters/constants/provinces";

const PAPER = "#fbf5e6";
const PETALS = Array.from({ length: 13 }, (_, index) => (index * 360) / 13);

interface ProvinceStampArt {
  ink: string;
  drawing: ReactNode;
}

function Ripples({ y }: { y: number }) {
  return (
    <path
      d={`M6 ${y}h22M34 ${y}h34M75 ${y}h19M14 ${y + 4}h30M52 ${y + 4}h30M24 ${y + 8}h18M50 ${y + 8}h24`}
      strokeWidth="1"
    />
  );
}

/** Khuê Văn Các at the Temple of Literature. */
const KHUE_VAN_CAC = (
  <>
    <circle cx="77" cy="22" r="9" fill="currentColor" stroke="none" opacity="0.28" />
    <path d="M50 11v5M47 16h6" />
    <path d="M37 17h26c2 6 6 9 12 10l-1 3H26l-1-3c6-1 10-4 12-10Z" fill="currentColor" />
    <path d="M33 30v6M67 30v6M42 30v6M58 30v6" />
    <path d="M30 36h40c3 6 8 9 15 10l-1 3H16l-1-3c7-1 12-4 15-10Z" fill="currentColor" />
    <path d="M27 49h46v23H27Z" fill={PAPER} />
    <path d="M33 49v23M67 49v23" />
    <circle cx="50" cy="60.5" r="9.5" />
    <circle cx="50" cy="60.5" r="4" fill="currentColor" />
    <path d="M50 51v19M40.5 60.5h19M43.3 53.8l13.4 13.4M56.7 53.8 43.3 67.2" strokeWidth="1.1" />
    <path d="M24 72h52v4H24Z" fill="currentColor" />
    <path d="M27 76h7v25h-7ZM66 76h7v25h-7Z" fill={PAPER} />
    <path d="M40 76h5v25h-5ZM55 76h5v25h-5Z" fill="currentColor" />
    <path d="M20 101h60v4H20ZM14 105h72v4H14Z" fill={PAPER} />
    <Ripples y={113} />
  </>
);

/** Ngọ Môn, the south gate of the Imperial City. */
const NGO_MON = (
  <>
    <path d="M12 21c4-5 10-4 12 0 5-2 9 1 9 4H9c0-2 1-4 3-4ZM70 14c3-4 8-3 10 0 4-1 7 1 7 4H67c0-2 1-4 3-4Z" strokeWidth="1.2" />
    <path d="M40 34h20c1 4 5 7 10 8l-1 2H31l-1-2c5-1 9-4 10-8Z" fill="currentColor" />
    <path d="M36 44v5M43 44v5M50 44v5M57 44v5M64 44v5" />
    <path d="M33 49h34c2 4 6 6 11 7l-1 2H23l-1-2c5-1 9-3 11-7Z" fill="currentColor" />
    <path d="M8 51h12c1 3 3 5 6 6v2H3l-1-2c3-1 5-3 6-6ZM80 51h12c1 3 3 5 6 6l-1 2H74v-2c3-1 5-3 6-6Z" fill="currentColor" />
    <path d="M7 59v10M14 59v10M21 59v10M28 58v11M36 58v11M43 58v11M57 58v11M64 58v11M72 58v11M79 59v10M86 59v10M93 59v10" />
    <path d="M2 69h96v4H2Z" fill="currentColor" />
    <path d="M4 73h92l2 32H2Z" fill={PAPER} />
    <path d="M4 80h92M3 87h22M75 87h22M3 94h22M75 94h22M3 100h22M75 100h22" strokeWidth="0.8" opacity="0.7" />
    <path d="M42 105V84h16v21ZM29 105V90h8v15ZM63 105V90h8v15Z" fill="currentColor" />
    <Ripples y={110} />
  </>
);

/** Wild sunflowers, dã quỳ, in front of Langbiang. */
const DA_QUY = (
  <>
    <path d="M1 54C12 46 14 36 22 36s8 5 12 2 8-19 14-19 8 14 14 17 8-2 13 1 10 12 24 18" />
    <path d="M6 58c18-7 34-3 46-1s30 1 42-4" strokeWidth="1" />
    <path d="M44 74c0 18-2 32-8 46M75 60c0 22-8 42-20 60" strokeWidth="2.2" />
    <path d="M39 108c-10-10-24-9-33-3 10 10 23 11 33 3ZM60 108c6-13 20-18 33-14-5 13-19 19-33 14Z" fill="currentColor" />
    <path d="M12 105c9-1 18 0 25 3M88 97c-10 2-19 5-27 11" stroke={PAPER} strokeWidth="1" />
    <g transform="translate(76 53) scale(0.62)">
      <Flower />
    </g>
    <g transform="translate(42 76)">
      <Flower />
    </g>
  </>
);

function Flower() {
  return (
    <>
      {PETALS.map((angle) => (
        <path key={angle} transform={`rotate(${angle})`} d="M0-7C-7-15-5-24 0-29 5-24 7-15 0-7Z" fill={PAPER} />
      ))}
      {PETALS.map((angle) => (
        <path key={angle} transform={`rotate(${angle})`} d="M0-11v-11" strokeWidth="0.9" />
      ))}
      <circle r="8.5" fill="currentColor" />
      <circle r="5" stroke={PAPER} strokeWidth="1.2" strokeDasharray="0.1 2.4" />
    </>
  );
}

const PROVINCE_STAMPS: Partial<Record<Province, ProvinceStampArt>> = {
  "Hà Nội": { ink: "color-mix(in srgb, var(--airmail-red) 78%, black)", drawing: KHUE_VAN_CAC },
  "Thừa Thiên Huế": { ink: "color-mix(in srgb, var(--chart-mood-very-happy) 78%, black)", drawing: NGO_MON },
  "Lâm Đồng": { ink: "color-mix(in srgb, var(--chart-mood-neutral) 78%, black)", drawing: DA_QUY },
};

export function getProvinceStamp(place: string | null | undefined): ProvinceStampArt | undefined {
  return PROVINCE_STAMPS[place as Province];
}
