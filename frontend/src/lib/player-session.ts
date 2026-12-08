export type StoredPlayerSession = {
  nickname: string;
  avatar: string;
  token: string;
};

const storageKey = (code: string) => `hootka:player:${code.trim().toUpperCase()}`;

/** Guarda la sesión anónima del jugador para poder reconectar sin perder puntos. */
export function savePlayerSession(
  code: string,
  session: StoredPlayerSession
): void {
  try {
    localStorage.setItem(storageKey(code), JSON.stringify(session));
  } catch {
    // Sin almacenamiento disponible: el jugador puede volver a entrar.
  }
}

export function readPlayerSession(code: string): StoredPlayerSession | null {
  try {
    const raw = localStorage.getItem(storageKey(code));
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredPlayerSession>;
    if (
      typeof parsed?.nickname !== "string" ||
      typeof parsed?.avatar !== "string" ||
      typeof parsed?.token !== "string"
    ) {
      return null;
    }

    return {
      nickname: parsed.nickname,
      avatar: parsed.avatar,
      token: parsed.token,
    };
  } catch {
    return null;
  }
}
