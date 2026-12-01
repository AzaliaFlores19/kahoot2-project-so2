import {
  Apple,
  Bird,
  Bone,
  BookOpenCheck,
  Bug,
  BugPlay,
  Cat,
  Dog,
  Fish,
  Mouse,
  Rabbit,
  Rat,
  Snail,
  Squirrel,
  Turtle,
  Worm,
  type LucideIcon,
} from "lucide-react";

type AvatarDef = {
  icon: LucideIcon;
  /** Color del icono; el fondo de la baldosa es neutro. */
  fg: string;
};

export const AVATAR_DEFS: AvatarDef[] = [
  { icon: Cat, fg: "text-orange-700 dark:text-orange-300" },
  { icon: Dog, fg: "text-amber-700 dark:text-amber-300" },
  { icon: Bird, fg: "text-sky-700 dark:text-sky-300" },
  { icon: Fish, fg: "text-cyan-700 dark:text-cyan-300" },
  { icon: Turtle, fg: "text-emerald-700 dark:text-emerald-300" },
  { icon: Rabbit, fg: "text-rose-700 dark:text-rose-300" },
  { icon: Squirrel, fg: "text-yellow-700 dark:text-yellow-300" },
  { icon: Mouse, fg: "text-slate-600 dark:text-slate-300" },
  { icon: Rat, fg: "text-violet-700 dark:text-violet-300" },
  { icon: BugPlay, fg: "text-lime-700 dark:text-lime-300" },
  { icon: Snail, fg: "text-teal-700 dark:text-teal-300" },
  { icon: Bug, fg: "text-fuchsia-700 dark:text-fuchsia-300" },
  { icon: Worm, fg: "text-pink-700 dark:text-pink-300" },
  { icon: Bone, fg: "text-blue-700 dark:text-blue-300" },
  { icon: Apple, fg: "text-red-700 dark:text-red-300" },
  { icon: BookOpenCheck, fg: "text-accent" },
];

export const AVATAR_COUNT = AVATAR_DEFS.length;

type AvatarSize = "sm" | "md" | "lg" | "xl";

const SIZES: Record<AvatarSize, { box: string; icon: number }> = {
  sm: { box: "h-8 w-8", icon: 15 },
  md: { box: "h-10 w-10", icon: 20 },
  lg: { box: "h-12 w-12", icon: 24 },
  xl: { box: "h-16 w-16", icon: 32 },
};

/** El avatar se guarda como índice (0-15) en texto. */
export function Avatar({
  avatarKey,
  size = "md",
}: {
  avatarKey: string | null;
  size?: AvatarSize;
}) {
  const index = Math.max(
    0,
    Math.min(AVATAR_DEFS.length - 1, parseInt(avatarKey ?? "0", 10) || 0)
  );
  const def = AVATAR_DEFS[index];
  const { box, icon } = SIZES[size];
  const Icon = def.icon;

  return (
    <span
      className={`flex ${box} shrink-0 items-center justify-center rounded-lg border border-line bg-surface ${def.fg}`}
    >
      <Icon size={icon} strokeWidth={1.8} aria-hidden />
    </span>
  );
}

export function AvatarPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (avatar: string) => void;
}) {
  const selectedIndex = parseInt(value, 10) || 0;

  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8" role="group" aria-label="Elige tu avatar">
      {AVATAR_DEFS.map((def, index) => {
        const Icon = def.icon;
        const isSelected = index === selectedIndex;

        return (
          <button
            key={index}
            type="button"
            onClick={() => onChange(String(index))}
            aria-label={`Avatar ${index + 1}`}
            aria-pressed={isSelected}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
              isSelected
                ? "border-accent bg-accent-fill text-on-accent"
                : `border-line bg-surface hover:border-line-strong ${def.fg}`
            }`}
          >
            <Icon size={18} strokeWidth={1.8} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
