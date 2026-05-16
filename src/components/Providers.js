"use client"; // This tells Next.js this component runs in the browser

import { SessionProvider } from "next-auth/react";

export default function Providers({ children }) {
  // The SessionProvider shares the user's login state with all the pages inside it
  return <SessionProvider>{children}</SessionProvider>;
}