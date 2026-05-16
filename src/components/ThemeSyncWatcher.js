"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";

export default function ThemeSyncWatcher() {
  const { data: session, status } = useSession();

  const syncGlobalAppTheme = () => {
    if (status === "authenticated" && session?.user?.id) {
      fetch(`/api/profile/settings?userId=${session.user.id}`)
        .then((res) => res.json())
        .then((settings) => {
          if (!settings.error && settings.theme) {
            if (settings.theme === "Dark Theme") {
              // Inject dark mode tokens simultaneously across your layout layers
              document.documentElement.classList.add("dark");
              document.body.classList.add("dark");
            } else {
              document.documentElement.classList.remove("dark");
              document.body.classList.remove("dark");
            }
          }
        })
        .catch((e) => console.error("Theme watcher compilation error:", e));
    }
  };

  // Run automatically when the session initializes or changes
  useEffect(() => {
    syncGlobalAppTheme();
  }, [status, session]);

  // Listen for immediate button toggle triggers from your profile page card dropdown
  useEffect(() => {
    window.addEventListener("theme-change", syncGlobalAppTheme);
    return () => window.removeEventListener("theme-change", syncGlobalAppTheme);
  }, [session]);

  return null; // This component handles side effects only and renders no visual markup
}