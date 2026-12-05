/** Las opciones pueden venir como arreglo JSON o como string JSON. */
export function parseOptions(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      // El valor no era JSON válido; se ignora.
    }
  }
  return [];
}

export function formatQuizDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es", { dateStyle: "medium" });
}

/** Tiempo transcurrido desde una marca tomada al cargar la pregunta. */
export function elapsedMsSince(startedAt: number): number {
  return Date.now() - startedAt;
}
