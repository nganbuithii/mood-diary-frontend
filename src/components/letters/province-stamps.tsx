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

/** Bến Thành market. */
const BEN_THANH = (
  <>
    <circle cx="18" cy="24" r="9" fill="currentColor" stroke="none" opacity="0.28" />
    <path d="M50 12v7" />
    <path d="M36 28c3-6 8-9 14-9s11 3 14 9Z" fill="currentColor" />
    <path d="M37 28h26v34H37Z" fill={PAPER} />
    <circle cx="50" cy="42" r="9" />
    <path d="M50 36v6l4 3" />
    <path d="M34 56h32v4H34Z" fill="currentColor" />
    <path d="M4 66 14 55h72l10 11Z" fill="currentColor" />
    <path d="M7 66h86v36H7Z" fill={PAPER} />
    <path d="M34 60h32v42H34Z" fill={PAPER} />
    <path d="M41 102V80a9 9 0 0 1 18 0v22Z" fill="currentColor" />
    <path d="M38 66h24" />
    <path d="M12 102V84a4.5 4.5 0 0 1 9 0v18ZM24 102V84a3.5 3.5 0 0 1 7 0v18ZM69 102V84a3.5 3.5 0 0 1 7 0v18ZM79 102V84a4.5 4.5 0 0 1 9 0v18Z" fill="currentColor" />
    <path d="M7 73h27M66 73h27" strokeWidth="1" />
    <path d="M2 102h96M10 108h30M48 108h40M26 113h44" />
  </>
);

/** The Dragon Bridge over the Hàn river. */
const CAU_RONG = (
  <>
    <path d="M8 40c4-5 10-4 12 0 5-2 8 1 8 4H5c0-2 1-4 3-4Z" strokeWidth="1.2" />
    <path d="M3 84C10 58 20 56 29 74s17 16 23-6 18-26 27-14" strokeWidth="7" />
    <path d="M3 84C10 58 20 56 29 74s17 16 23-6 18-26 27-14" stroke={PAPER} strokeWidth="1.2" strokeDasharray="0.1 4" />
    <path d="M13 61l-3-8 8 5M57 53l-1-9 8 5" fill="currentColor" />
    <path d="M70 43c-6-3-8-9-6-14 3 3 6 4 9 4-1-4 0-8 3-11 1 4 4 7 7 8 5 1 8 3 9 6 3-1 6 0 6 3s-3 4-6 4l-13 2c2 3 6 4 11 3-3 5-9 6-14 4-2 3-5 5-9 5Z" fill="currentColor" />
    <path d="M79 31c4-7 9-9 15-9M75 30c1-7 4-12 9-15" strokeWidth="2.2" />
    <path d="M80 54c0 4 2 6 5 7" strokeWidth="1.2" />
    <circle cx="82" cy="36" r="1.7" fill={PAPER} stroke="none" />
    <path d="M0 84h100v5H0Z" fill="currentColor" />
    <path d="M20 89h7v14h-7ZM47 89h7v14h-7ZM74 89h7v14h-7Z" fill={PAPER} />
    <Ripples y={107} />
  </>
);

/** A junk among the karsts of Hạ Long bay. */
const HA_LONG = (
  <>
    <circle cx="50" cy="22" r="9" fill="currentColor" stroke="none" opacity="0.28" />
    <path d="M1 84V52c2-12 8-20 14-20s9 8 12 18 7 14 8 34Z" fill="currentColor" />
    <path d="M66 84c0-16 4-22 7-32s7-24 13-24 11 10 13 22v34Z" fill="currentColor" />
    <path d="M10 44c-1 8 1 14-1 22M19 46c0 7 3 11 2 20M82 42c0 9-3 14-2 24M91 46c1 8-1 12 1 20" stroke={PAPER} strokeWidth="1.2" />
    <path d="M34 84c1-8 4-14 8-14s5 6 7 14" />
    <path d="M52 96V48" />
    <path d="M52 48c13 5 18 18 16 36-6-3-11-3-16-1Z" fill={PAPER} />
    <path d="M52 58c7 0 11 2 14 5M52 67c8-1 12 0 16 4M52 75c8-1 12 0 16 2" strokeWidth="1.1" />
    <path d="M50 54c-10 6-14 16-14 29 5-2 9-2 14-1Z" fill={PAPER} />
    <path d="M49 64c-5 0-8 2-10 4M49 73c-6-1-9 0-12 2" strokeWidth="1.1" />
    <path d="M27 91h50c-1 7-5 12-10 13H38c-6-1-10-6-11-13Z" fill="currentColor" />
    <path d="M1 88h20M82 88h17" />
    <Ripples y={109} />
  </>
);

/** The covered Japanese bridge in Hội An. */
const CHUA_CAU = (
  <>
    <path d="M14 14v8M86 14v8" />
    <path d="M8 26c0-5 3-6 6-6s6 1 6 6-3 6-6 6-6-1-6-6ZM80 26c0-5 3-6 6-6s6 1 6 6-3 6-6 6-6-1-6-6Z" fill="currentColor" />
    <path d="M14 32v5M86 32v5" />
    <path d="M33 38c10-4 24-4 34 0 2 5 6 8 11 9v4H22v-4c5-1 9-4 11-9Z" fill="currentColor" />
    <path d="M10 49h18l-3 8H4c3-2 5-5 6-8ZM72 49h18c1 3 3 6 6 8H75Z" fill="currentColor" />
    <path d="M27 51h46v23H27Z" fill={PAPER} />
    <path d="M7 57h20v17H7ZM73 57h20v17H73Z" fill={PAPER} />
    <path d="M34 51v23M42 51v23M58 51v23M66 51v23M13 57v17M20 57v17M80 57v17M87 57v17" />
    <circle cx="50" cy="60" r="5" fill="currentColor" />
    <path d="M27 67h46M7 67h20M73 67h20" />
    <path d="M2 74h96v28H86c0-9-4-15-10-15s-10 6-10 15h-6c0-9-4-15-10-15s-10 6-10 15h-6c0-9-4-15-10-15s-10 6-10 15H2Z" fill="currentColor" />
    <Ripples y={108} />
  </>
);

/** Rowing through the caves of Tràng An. */
const TRANG_AN = (
  <>
    <path d="M0 78V46c5-14 11-20 17-18s9 12 14 14 7-24 17-25 12 18 17 22 7-10 14-10 15 12 21 27v22Z" fill="currentColor" />
    <path d="M14 38c-2 8 1 13-1 20M25 46c1 6-1 9 0 14M46 26c-3 9 1 15-2 24M55 28c0 8 4 12 3 20M80 40c-2 7 1 11-1 18M90 48c1 5-1 8 0 12" stroke={PAPER} strokeWidth="1.2" />
    <path d="M28 78c0-15 9-23 22-23s22 8 22 23Z" fill={PAPER} />
    <path d="M2 82h20M78 82h20" />
    <path d="M22 96c18 6 38 6 56 0-3 8-10 11-28 11s-25-3-28-11Z" fill="currentColor" />
    <path d="M55 98c-1-9 1-15 6-15s7 6 7 14M34 98c-1-7 1-12 5-12s6 5 5 12" fill="currentColor" />
    <path d="M51 82c4-2 7-6 10-11 3 5 6 9 10 11-6 2-14 2-20 0ZM30 86c4-2 6-5 9-9 3 4 5 7 9 9-5 2-13 2-18 0Z" fill="currentColor" strokeWidth="0.8" />
    <path d="M62 91 82 106" />
    <Ripples y={111} />
  </>
);

/** A boat at the floating market, its goods hung from a pole. */
const CHO_NOI = (
  <>
    <circle cx="80" cy="24" r="10" fill="currentColor" stroke="none" opacity="0.28" />
    <path d="M22 90V10M8 16h30" strokeWidth="2.2" />
    <path d="M10 16v9M35 16v7" strokeWidth="1.1" />
    <ellipse cx="10" cy="33" rx="7.5" ry="8" fill={PAPER} />
    <path d="M10 25c-4 5-4 11 0 16 4-5 4-11 0-16" strokeWidth="1" />
    <ellipse cx="35" cy="40" rx="6.5" ry="9" fill="currentColor" />
    <path d="M35 31c-1-4-3-6-6-8M35 31v-8M35 31c1-4 3-6 6-8" />
    <path d="M30 37l9 8M31 43l5 4M40 37l-9 8M39 43l-5 4" stroke={PAPER} strokeWidth="0.9" />
    <path d="M44 72c0-14 7-20 19-20s19 6 19 20Z" fill="currentColor" />
    <path d="M52 71c0-9 2-14 5-18M63 71V53M74 71c0-9-2-14-5-18" stroke={PAPER} strokeWidth="1.1" />
    <path d="M46 72v14M80 72v14" />
    <circle cx="34" cy="80" r="6" fill={PAPER} />
    <circle cx="54" cy="81" r="5" fill={PAPER} />
    <circle cx="65" cy="81" r="5" fill={PAPER} />
    <circle cx="59.5" cy="74" r="4.5" fill={PAPER} />
    <path d="M34 74v12M31 75c-2 4-2 7 0 10M37 75c2 4 2 7 0 10" strokeWidth="1" />
    <path d="M1 80c10 5 18 6 28 6h46c9 0 16-2 24-7-3 14-10 24-20 24H22C12 103 4 93 1 80Z" fill="currentColor" />
    <path d="M10 91c6 2 12 2 20 2h42c6 0 11-1 17-3" stroke={PAPER} strokeWidth="1.2" />
    <circle cx="90" cy="87" r="2" fill={PAPER} stroke="none" />
    <Ripples y={108} />
  </>
);

/** Buckwheat flowers on the stone plateau. */
const TAM_GIAC_MACH = (
  <>
    <path d="M0 50 15 30l10 10 15-22 13 18 12-13 13 16 9-8 13 19" />
    <path d="M0 62c16-7 30-6 44-2s36 3 56-5" strokeWidth="1" />
    <path d="M50 114C49 96 50 80 49 62M50 100c-8-8-16-12-24-15M50 94c8-8 17-11 25-13" strokeWidth="2.2" />
    <path d="M50 113c-6-14-20-15-30-9 8 1 9 8 9 8s13 3 21 1ZM50 113c6-14 20-15 30-9-8 1-9 8-9 8s-13 3-21 1Z" fill="currentColor" />
    {[
      [49, 56, 1],
      [38, 64, 0.75],
      [60, 65, 0.75],
      [49, 72, 0.7],
      [24, 82, 0.8],
      [15, 74, 0.6],
      [33, 80, 0.55],
      [77, 78, 0.8],
      [86, 70, 0.6],
      [68, 78, 0.55],
    ].map(([x, y, size]) => (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
        {[0, 72, 144, 216, 288].map((angle) => (
          <path key={angle} transform={`rotate(${angle})`} d="M0-1C-7-4-6-12 0-13 6-12 7-4 0-1Z" fill={PAPER} />
        ))}
        <circle r="2.6" fill="currentColor" />
      </g>
    ))}
  </>
);

/** The sail landmark at the southern tip, between mangroves. */
const MUI_CA_MAU = (
  <>
    <circle cx="20" cy="26" r="10" fill="currentColor" stroke="none" opacity="0.28" />
    <path d="M62 24l4 3 4-3M74 32l3.5 2.5 3.5-2.5M82 20l3 2 3-2" strokeWidth="1.3" />
    <path d="M44 14v76" strokeWidth="2.2" />
    <path d="M47 17c19 12 27 32 23 58-8-3-16-3-23-1Z" fill="currentColor" />
    <path d="M41 28C29 40 24 56 25 74c6-2 11-2 16-1Z" fill={PAPER} />
    <path d="M50 38c7 0 12 2 16 5M50 56c9-1 14 1 20 3" stroke={PAPER} strokeWidth="1.2" />
    <path d="M18 81h60c-3 11-9 17-18 17H34c-8 0-13-6-16-17Z" fill="currentColor" />
    <path d="M24 87h48" stroke={PAPER} strokeWidth="1.2" />
    <path d="M7 82V66M7 82c-4 4-5 9-6 16M7 82c0 6-1 10 0 16M7 82c4 4 5 9 7 16M92 80V62M92 80c-4 4-5 10-7 18M92 80c0 7 1 12 0 18M92 80c4 4 5 9 6 18" />
    <path d="M7 68c-8 0-9-10-3-12 1-6 10-6 10 0 6 2 4 12-7 12ZM92 64c-9 0-11-11-4-13 1-7 11-6 10 0 5 3 3 13-6 13Z" fill="currentColor" />
    <Ripples y={105} />
  </>
);

/** Printed on cream in every theme, so the inks don't change with it either. */
const INK = {
  red: "#99341f",
  violet: "#6a479c",
  ochre: "#8a640a",
  blue: "#245f93",
  rose: "#9c3049",
};

const PROVINCE_STAMPS: Partial<Record<Province, ProvinceStampArt>> = {
  "Cà Mau": { ink: INK.blue, drawing: MUI_CA_MAU },
  "Cần Thơ": { ink: INK.ochre, drawing: CHO_NOI },
  "Đà Nẵng": { ink: INK.red, drawing: CAU_RONG },
  "Hà Giang": { ink: INK.rose, drawing: TAM_GIAC_MACH },
  "Hà Nội": { ink: INK.red, drawing: KHUE_VAN_CAC },
  "Lâm Đồng": { ink: INK.ochre, drawing: DA_QUY },
  "Ninh Bình": { ink: INK.violet, drawing: TRANG_AN },
  "Quảng Nam": { ink: INK.ochre, drawing: CHUA_CAU },
  "Quảng Ninh": { ink: INK.blue, drawing: HA_LONG },
  "Thừa Thiên Huế": { ink: INK.violet, drawing: NGO_MON },
  "TP. Hồ Chí Minh": { ink: INK.red, drawing: BEN_THANH },
};

export function getProvinceStamp(place: string | null | undefined): ProvinceStampArt | undefined {
  return PROVINCE_STAMPS[place as Province];
}
