"use client";

import { SessionProvider } from "next-auth/react";

// Makes NextAuth session state available throughout the client application.
export default function Providers({ children }) {
    return (
        <SessionProvider>
            {children}
        </SessionProvider>
    );
}