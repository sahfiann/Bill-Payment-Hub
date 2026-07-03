import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";

const queryClient = new QueryClient();

function App() {
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("bayarkita_theme") === "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("bayarkita_theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Home isDark={isDark} toggleTheme={toggleTheme} />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
