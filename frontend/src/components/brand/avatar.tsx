import {
  Bird,
  Bug,
  BugPlay,
  Cat,
  Dog,
  Fish,
  Mouse,
  Panda,
  Rabbit,
  Rat,
  Shell,
  Shrimp,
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
  /** Nombre accesible del animal. */
  label: string;
};

/** Solo animales: el avatar se guarda como índice (0-15) en texto. */
export const AVATAR_DEFS: AvatarDef[] = [
  { icon: Cat, fg: "text-orange-700 dark:text-orange-300", label: "Gato" },
  { icon: Dog, fg: "text-amber-700 dark:text-amber-300", label: "Perro" },
  { icon: Bird, fg: "text-sky-700 dark:text-sky-300", label: "Pájaro" },
  { icon: Fish, fg: "text-cyan-700 dark:text-cyan-300", label: "Pez" },
  { icon: Turtle, fg: "text-emerald-700 dark:text-emerald-300", label: "Tortuga" },
  { icon: Rabbit, fg: "text-rose-700 dark:text-rose-300", label: "Conejo" },
  { icon: Squirrel, fg: "text-yellow-700 dark:text-yellow-300", label: "Ardilla" },
  { icon: Mouse, fg: "text-slate-600 dark:text-slate-300", label: "Ratón" },
  { icon: Rat, fg: "text-violet-700 dark:text-violet-300", label: "Rata" },
  { icon: BugPlay, fg: "text-lime-700 dark:text-lime-300", label: "Insecto" },
  { icon: Snail, fg: "text-teal-700 dark:text-teal-300", label: "Caracol" },
  { icon: Bug, fg: "text-fuchsia-700 dark:text-fuchsia-300", label: "Escarabajo" },
  { icon: Worm, fg: "text-pink-700 dark:text-pink-300", label: "Gusano" },
  { icon: Panda, fg: "text-zinc-600 dark:text-zinc-300", label: "Panda" },
  { icon: Shell, fg: "text-rose-600 dark:text-rose-300", label: "Concha" },
  { icon: Shrimp, fg: "text-orange-500 dark:text-orange-300", label: "Camarón" },
];

export const AVATAR_COUNT = AVATAR_DEFS.length;

type AvatarSize = "sm" | "md" | "lg" | "xl";

const SIZES: Record<AvatarSize, { box: string; icon: number }> = {
  sm: { box: "h-8 w-8", icon: 15 },
  md: { box: "h-10 w-10", icon: 20 },
  lg: { box: "h-12 w-12", icon: 24 },
  xl: { box: "h-16 w-16", icon: 32 },
};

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
      title={def.label}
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
    <div
      className="grid grid-cols-4 gap-2 sm:grid-cols-8"
      role="group"
      aria-label="Elige tu avatar"
    >
      {AVATAR_DEFS.map((def, index) => {
        const Icon = def.icon;
        const isSelected = index === selectedIndex;

        return (
          <button
            key={index}
            type="button"
            onClick={() => onChange(String(index))}
            aria-label={def.label}
            aria-pressed={isSelected}
            title={def.label}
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
