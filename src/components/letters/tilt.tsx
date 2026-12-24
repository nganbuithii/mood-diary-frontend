"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "cn";

const MAX_TILT_DEG = 7;

/** Leans its contents toward the pointer. The envelope inside reads the --lean and --light values for its shadow, seal and sheen. */
export function Tilt({ children, disabled = false, className }: { children: ReactNode; disabled?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (!element || disabled || event.pointerType !== "mouse") return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    element.style.setProperty("--tilt-x", `${(0.5 - y) * MAX_TILT_DEG * 2}deg`);
    element.style.setProperty("--tilt-y", `${(x - 0.5) * MAX_TILT_DEG * 2}deg`);
    element.style.setProperty("--lean-x", String((x - 0.5) * 2));
    element.style.setProperty("--lean-y", String((y - 0.5) * 2));
    element.style.setProperty("--light-x", `${x * 100}%`);
    element.style.setProperty("--light-y", `${y * 100}%`);
    element.style.setProperty("--light", "1");
  };

  const leave = () => {
    const element = ref.current;
    if (!element) return;
    element.style.setProperty("--tilt-x", "0deg");
    element.style.setProperty("--tilt-y", "0deg");
    element.style.setProperty("--lean-x", "0");
    element.style.setProperty("--lean-y", "0");
    element.style.setProperty("--light", "0");
  };

  return (
    <div className="[perspective:900px]" onPointerMove={move} onPointerLeave={leave}>
      <div
        ref={ref}
        className={cn(
          "relative transition-transform duration-300 ease-out [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] motion-reduce:transform-none",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
