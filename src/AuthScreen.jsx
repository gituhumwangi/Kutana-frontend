import React, { useState } from "react";
import { Sparkles, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { supabase } from "./supabaseClient";
import { EB_ORANGE } from "./Shared";

function SocialButton({ label, children }) {
  return (
    <button
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        fontFamily: "Arial, Helvetica, sans-serif",
        fontSize: 14,
        fontWeight: 600,
        color: "#F7EFE3",
        background: "#2A1F35",
        border: "1px solid #3D2E4A",
        borderRadius: 4,
        padding: "10px 0",
        cursor: "pointer",
      }}
    >
      {children}
      {label}
    </button>
  );
}

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("signup"); // "signup" | "signin"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async () => {
    if (!email || !password) {
      setErrorMsg("Enter both email and password.");
      return;
    }
    setLoading(true);
    setErrorMsg("");

    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    const user = data.user;
    if (!user) {
      setErrorMsg("Check your email to confirm your account, then log in.");
      return;
    }

    await supabase.from("profiles").upsert({ id: user.id }, { onConflict: "id" });

    onAuth({ id: user.id, email: user.email });
  };

  const ebInput = {
    width: "100%",
    fontFamily: "Arial, Helvetica, sans-serif",
    fontSize: 15,
    color: "#F7EFE3",
    background: "#1E1526",
    border: "1px solid #3D2E4A",
    borderRadius: 4,
    padding: "12px 40px 12px 40px",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#1E1526",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Arial, Helvetica, sans-serif",
        padding: 24,
      }}
    >
      <div style={{ width: 400, maxWidth: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", marginBottom: 28 }}>
          <Sparkles size={20} color={EB_ORANGE} />
          <span style={{ fontFamily: "Fraunces, serif", fontSize: 24, color: "#F7EFE3" }}>Kutana</span>
        </div>

        <div style={{ display: "flex", borderBottom: "1px solid #3D2E4A", marginBottom: 24 }}>
          {[
            { key: "signup", label: "Sign up" },
            { key: "signin", label: "Log in" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setMode(t.key)}
              style={{
                flex: 1,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "10px 0",
                fontSize: 15,
                fontWeight: 700,
                color: mode === t.key ? "#F7EFE3" : "#B8A9C4",
                borderBottom: mode === t.key ? `3px solid ${EB_ORANGE}` : "3px solid transparent",
                marginBottom: -1,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
          <SocialButton label="Continue with Google">
            <svg width="16" height="16" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.6 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.4-.1-2.7-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 6.1 29.6 4 24 4 16.2 4 9.5 8.4 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.4 0 10.3-2.1 14-5.4l-6.5-5.3c-2.1 1.5-4.8 2.5-7.5 2.5-5.4 0-9.9-3.4-11.5-8.1l-6.5 5C9.4 39.6 16.1 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.9 2.6-2.6 4.8-4.8 6.3l6.5 5.3C40.5 36.9 44 31 44 24c0-1.4-.1-2.7-.4-3.5z" />
            </svg>
            Continue with Google
          </SocialButton>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "18px 0" }}>
          <div style={{ flex: 1, height: 1, background: "#3D2E4A" }} />
          <span style={{ fontSize: 13, color: "#B8A9C4" }}>or</span>
          <div style={{ flex: 1, height: 1, background: "#3D2E4A" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#B8A9C4", display: "block", marginBottom: 6 }}>
              Email
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={16} color="#B8A9C4" style={{ position: "absolute", left: 12, top: 14 }} />
              <input
                style={ebInput}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#B8A9C4", display: "block", marginBottom: 6 }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={16} color="#B8A9C4" style={{ position: "absolute", left: 12, top: 14 }} />
              <input
                style={ebInput}
                type={showPw ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                onClick={() => setShowPw((v) => !v)}
                style={{ position: "absolute", right: 10, top: 10, background: "none", border: "none", cursor: "pointer", padding: 4 }}
              >
                {showPw ? <EyeOff size={16} color="#B8A9C4" /> : <Eye size={16} color="#B8A9C4" />}
              </button>
            </div>
          </div>

          {errorMsg && <p style={{ fontSize: 13, color: "#F2665B", margin: "-4px 0 0" }}>{errorMsg}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              marginTop: 6,
              width: "100%",
              padding: "13px 0",
              borderRadius: 999,
              border: "none",
              cursor: loading ? "default" : "pointer",
              background: EB_ORANGE,
              color: "#1E1526",
              fontSize: 15,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Please wait..." : mode === "signup" ? "Sign up" : "Log in"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </div>

        <p style={{ fontSize: 12.5, color: "#B8A9C4", textAlign: "center", marginTop: 20, lineHeight: 1.5 }}>
          By continuing, you agree to Kutana's Terms of Service and acknowledge our Privacy Policy.
        </p>
      </div>
    </div>
  );
}