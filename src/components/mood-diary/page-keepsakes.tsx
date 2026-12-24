import { RemoteImage } from "@/components/ui/remote-image";
import { SongArtwork } from "@/components/songs/song-artwork";
import type { DiaryEntryDto } from "@/features/diary/types/diary-entry.types";

export function PageKeepsakes({ entry }: { entry: Pick<DiaryEntryDto, "photoUrls" | "song"> }) {
  if (entry.photoUrls.length === 0 && !entry.song) return null;

  return (
    <div className="mt-7 flex flex-col gap-5">
      {entry.photoUrls.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {entry.photoUrls.map((url) => (
            <span key={url} className="relative aspect-square overflow-hidden rounded-[3px]">
              <RemoteImage src={url} alt="Photo from this page" fill sizes="(min-width: 640px) 220px, 30vw" className="object-cover" />
            </span>
          ))}
        </div>
      )}
      {entry.song && (
        <div className="flex min-w-0 items-center gap-3">
          <SongArtwork url={entry.song.artworkUrl} className="size-11 rounded-[3px]" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-foreground">{entry.song.title}</span>
            <span className="truncate text-sm text-muted-foreground">{entry.song.artist}</span>
          </span>
        </div>
      )}
    </div>
  );
}
