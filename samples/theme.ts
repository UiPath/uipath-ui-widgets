import { createContext, useContext } from "react";

export type SampleTheme = "light" | "dark";

export interface ThemeContextValue {
  theme: SampleTheme;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}
