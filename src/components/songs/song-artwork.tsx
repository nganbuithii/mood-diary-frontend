import { Music2 } from "lucide-react";
import { cn } from "cn";
import { RemoteImage } from "@/components/ui/remote-image";

interface SongArtworkProps {
  url: string | null;
  className?: string;
  iconClassName?: string;
}

export function SongArtwork({ url, className, iconClassName }: SongArtworkProps) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-accent-blue/30 text-foreground shadow-sm",
        className,
      )}
    >
      {url ? <RemoteImage src={url} alt="" fill sizes="96px" className="object-cover" /> : <Music2 className={cn("size-4", iconClassName)} />}
    </span>
  );
}
