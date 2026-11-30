"use client";

import {
  createContext,
  useCallback,
  useContext,
  type ReactNode,
} from "react";

type ThemeContextValue = {
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  toggle: () => {},
});

/**
 * El tema vive en la clase `dark` de <html> (la aplica un script antes del
 * primer pintado), así que no necesita estado de React: los estilos cambian
 * con la variante `dark:` y aquí solo se alterna la clase.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const toggle = useCallback(() => {
    const root = document.documentElement;
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem("qb-theme", isDark ? "dark" : "light");
    } catch {
      // Almacenamiento no disponible (modo privado); el tema solo dura la sesión.
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ toggle }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
