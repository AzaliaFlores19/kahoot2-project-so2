const FEATURES = [
  "Cuestionarios de 10 o más preguntas en minutos.",
  "Salas en vivo sincronizadas con tus alumnos.",
  "Puntaje calculado en el servidor, sin trampas.",
];

export function BrandPanel() {
  return (
    <div className="relative hidden flex-col justify-between bg-accent-fill p-8 text-on-accent md:flex">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-on-accent/85">
          Panel docente
        </p>
        <p className="mt-6 font-display text-[2.5rem] font-semibold leading-[0.92] tracking-[-0.04em]">
          Tu clase,
          <br />
          convertida
          <br />
          <span className="text-on-accent/70">en juego.</span>
        </p>
      </div>

      <ul className="mt-10 space-y-4 border-t border-on-accent/20 pt-6 text-sm leading-relaxed text-on-accent/85">
        {FEATURES.map((feature) => (
          <li key={feature} className="flex gap-3">
            <span
              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-on-accent/70"
              aria-hidden
            />
            {feature}
          </li>
        ))}
      </ul>

      <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.16em] text-on-accent/85">
        Kahoot · Sistemas Operativos II
      </p>
    </div>
  );
}
