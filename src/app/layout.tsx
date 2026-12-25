import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { TopNav } from "@/components/layout/TopNav";
import { NodeMeshCanvas } from "@/components/layout/NodeMeshCanvas";

export const metadata: Metadata = {
  title: "NOTES // RAG — Encrypted Notes & AI Chat Vault",
  description:
    "Store AI chats and personal notes, query with cited RAG, and share temporary read-only links.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="relative min-h-screen antialiased">
        <ThemeProvider>
          <AuthProvider>
            <NodeMeshCanvas />
            <div className="relative z-10 flex min-h-screen flex-col">
              <TopNav />
              <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
                {children}
              </main>
            </div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
