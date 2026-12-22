import { MOOD_META, MOOD_OPTIONS } from "@/components/mood-diary/mood.constants";
import type { YearSummary } from "@/features/diary/utils/year-summary";
import type { Mood } from "@/features/diary/types/mood.types";
import { formatDate, formatDateKey, isAfterDay } from "@/lib/date";

const WIDTH = 1080;
const HEIGHT = 1350;
const PAD = 96;

const CHART_VAR: Record<Mood, string> = {
  VERY_SAD: "--chart-mood-very-sad",
  SAD: "--chart-mood-sad",
  NEUTRAL: "--chart-mood-neutral",
  HAPPY: "--chart-mood-happy",
  VERY_HAPPY: "--chart-mood-very-happy",
};

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
  ctx.fill();
}

// Tokens like --muted are color-mix() expressions; letting the browser compute them gives canvas a plain color.
function resolveColors(names: string[]) {
  const probe = document.createElement("span");
  probe.hidden = true;
  document.body.append(probe);
  const resolved = new Map<string, string>();
  for (const name of names) {
    probe.style.color = `var(${name})`;
    resolved.set(name, getComputedStyle(probe).color);
  }
  probe.remove();
  return (name: string) => resolved.get(name) ?? "black";
}

// Only colors and counts go on the image; no note text ever leaves the diary this way.
export async function drawYearShareImage(summary: YearSummary, moodByDate: Map<string, Mood>, today: Date) {
  const styles = getComputedStyle(document.body);
  const serif = styles.getPropertyValue("--font-cormorant").trim() || "serif";
  const sans = styles.getPropertyValue("--font-manrope").trim() || "sans-serif";
  const color = resolveColors([
    "--surface",
    "--foreground",
    "--muted",
    "--muted-foreground",
    "--primary-hover",
    ...Object.values(CHART_VAR),
  ]);
  await Promise.all([document.fonts.load(`600 72px ${serif}`), document.fonts.load(`500 28px ${sans}`), document.fonts.load(`600 64px ${sans}`)]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");

  ctx.fillStyle = color("--surface");
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Canvas can't turn on lining figures, and Cormorant's old-style digits read oddly at this size.
  ctx.fillStyle = color("--foreground");
  ctx.font = `600 150px ${sans}`;
  ctx.fillText(String(summary.year), PAD - 8, PAD + 120);

  ctx.font = `600 72px ${serif}`;
  ctx.fillText("my year in pages", PAD, PAD + 210);

  if (summary.topMood) {
    ctx.fillStyle = color("--muted-foreground");
    ctx.font = `500 32px ${sans}`;
    ctx.fillText(`Mostly ${MOOD_META[summary.topMood].label.toLowerCase()}`, PAD, PAD + 270);
  }

  const labelWidth = 64;
  const gap = 4;
  const cell = (WIDTH - PAD * 2 - labelWidth - gap * 30) / 31;
  const gridTop = PAD + 360;
  const muted = color("--muted");

  ctx.font = `500 20px ${sans}`;
  for (let month = 0; month < 12; month++) {
    const y = gridTop + month * (cell + gap);
    ctx.fillStyle = color("--muted-foreground");
    ctx.fillText(formatDate(new Date(summary.year, month, 1), "shortMonth"), PAD, y + cell - 6);

    const daysInMonth = new Date(summary.year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(summary.year, month, day);
      if (isAfterDay(date, today)) continue;
      const mood = moodByDate.get(formatDateKey(date));
      ctx.fillStyle = mood ? color(CHART_VAR[mood]) : muted;
      roundedRect(ctx, PAD + labelWidth + (day - 1) * (cell + gap), y, cell, 4);
    }
  }

  const legendTop = gridTop + 12 * (cell + gap) + 48;
  let x = PAD;
  ctx.font = `500 24px ${sans}`;
  for (const mood of MOOD_OPTIONS) {
    ctx.fillStyle = color(CHART_VAR[mood.value]);
    roundedRect(ctx, x, legendTop, 22, 5);
    ctx.fillStyle = color("--muted-foreground");
    ctx.fillText(mood.label, x + 34, legendTop + 20);
    x += 34 + ctx.measureText(mood.label).width + 40;
  }

  const stats = [
    { value: String(summary.pages), label: summary.pages === 1 ? "page" : "pages" },
    { value: String(summary.longestRun), label: "days in a row, at best" },
    { value: String(summary.songs.length), label: summary.songs.length === 1 ? "song" : "songs" },
  ];
  const statsTop = legendTop + 110;
  const column = (WIDTH - PAD * 2) / stats.length;
  stats.forEach((stat, index) => {
    ctx.fillStyle = color("--foreground");
    ctx.font = `600 64px ${sans}`;
    ctx.fillText(stat.value, PAD + index * column, statsTop + 60);
    ctx.fillStyle = color("--muted-foreground");
    ctx.font = `500 24px ${sans}`;
    ctx.fillText(stat.label, PAD + index * column, statsTop + 100);
  });

  ctx.fillStyle = color("--muted-foreground");
  ctx.font = `500 24px ${sans}`;
  ctx.fillText("Mood Diary", PAD, HEIGHT - PAD + 20);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Couldn't create the image."))), "image/png"),
  );
}
