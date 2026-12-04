"use client"
import { useState } from "react";
import Navbar from "../../../../componentFiles/navbar";
import { AuthCard } from "../../../../componentFiles/authCard";
import { Features } from "../../../../componentFiles/features";
import { Logo } from "../../../../componentFiles/logo";
import "../../../../pageStyles/authPage.css";

// Displays manual/Google sign-in and sign-up flows with birthday setup.
export default function AuthPage() {
  const [mode, setMode] = useState("signin");
  const [showText, setShowText] = useState(true);
  return (
    <div className="auth-page">
      <Navbar />
      <main className="auth-main">
        <h1 className="welcome-title">
          {mode === "signin" ? <>Welcome <em>back</em>.</> : <>Create <em>account</em>.</>}
        </h1>
        {showText == true ? (
          <p className="welcome-sub">
            {mode === "signin" ? "Sign in to continue your journey." : "Sign up to start your journey."}
          </p>
        ) : (
          <p className="welcome-sub">
            Please provide your BirthDay information
          </p>
        )}
        <AuthCard mode={mode} setMode={setMode} showText={setShowText} />
        <Features />
      </main>
      <footer className="footer">
        <Logo />
        <span>© 2025 Rewind. All rights reserved.</span>
      </footer>
    </div>
  );
}
