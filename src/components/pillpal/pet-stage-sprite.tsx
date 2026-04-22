import Image from "next/image";
import { cn } from "@/lib/utils";

export function normalizePetStage(stage: number): number {
  return Math.max(1, Math.min(10, Math.round(stage)));
}

export function petStageImageSrc(stage: number): string {
  const n = normalizePetStage(stage);
  return `/pet/stages/${n}/stage${n}.png`;
}

export function PetStageSprite({
  stage,
  mood,
  className,
  label,
}: {
  stage: number;
  mood: "happy" | "neutral" | "sad";
  className?: string;
  label: string;
}) {
  const src = petStageImageSrc(stage);

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative overflow-visible bg-transparent", className)}
    >
      <Image
        src={src}
        alt=""
        fill
        sizes="(max-width: 768px) 45vw, 280px"
        className={cn(
          "object-contain object-center",
          mood === "sad" && "opacity-90 saturate-[0.78]",
          mood === "neutral" && "opacity-95 saturate-[0.92]",
        )}
        style={{
          top: "52px",
          right: "0px",
          bottom: "0px",
          left: "-2px",
        }}
        priority={normalizePetStage(stage) <= 2}
      />
    </div>
  );
}
