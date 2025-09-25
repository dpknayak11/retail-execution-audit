import React, { createContext, useState, useEffect } from "react";
import { ConfigProvider } from "antd";

// theme context
export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const toggleTheme = () => setDark((d) => !d);

  // antd theme override
  const theme = {
    token: {
      colorPrimary: dark ? "#ff5722" : "#1677ff",
      colorBgBase: dark ? "#18181b" : "#f6f8fa",
    },
    algorithm: dark ? undefined : undefined,
  };

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme }}>
      <ConfigProvider theme={theme}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  );
};