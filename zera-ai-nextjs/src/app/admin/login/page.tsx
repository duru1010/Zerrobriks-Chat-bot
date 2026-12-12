
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.error || data.message || "Invalid email or password."
        );
        setLoading(false);
        return;
      }

      setSuccess("Login successful! Redirecting to dashboard...");

      // Navigate directly after successful login.
      // The login API must set the authentication cookie.
      router.replace("/admin");

    } catch (err) {
      console.error("Admin login error:", err);
      setError("Unable to connect to the server. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#FAF7F2",
        padding: "36px 16px",
        color: "#30231F",
      }}
    >
      <div style={{ width: "100%", maxWidth: "440px" }}>
        {/* Logo / Branding */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              margin: "0 auto 12px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #9D7C2E, #731311)",
              color: "#FFFFFF",
              fontFamily: "'Manrope', sans-serif",
              fontSize: "26px",
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 8px 20px rgba(115, 19, 17, 0.24)",
            }}
          >
            Z
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: "'Manrope', sans-serif",
              fontSize: "28px",
              fontWeight: 800,
              color: "#30231F",
              letterSpacing: "-0.4px",
            }}
          >
            ZEROBRIKS
          </h1>

          <p
            style={{
              margin: "6px 0 0",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.6px",
              textTransform: "uppercase",
              color: "#897D72",
            }}
          >
            Admin Control Panel
          </p>
        </div>

        {/* Login Card */}
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #EAE2D7",
            borderRadius: "24px",
            padding: "30px",
            boxShadow: "0 16px 40px rgba(48, 35, 31, 0.08)",
          }}
        >
          <div style={{ marginBottom: "22px" }}>
            <h2
              style={{
                margin: 0,
                fontFamily: "'Manrope', sans-serif",
                fontSize: "22px",
                fontWeight: 800,
                color: "#30231F",
              }}
            >
              Admin Login
            </h2>

            <p
              style={{
                margin: "6px 0 0",
                fontSize: "13px",
                color: "#7E7166",
                lineHeight: 1.5,
              }}
            >
              Sign in to access your administration dashboard.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            {/* Email */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <label
                htmlFor="email"
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#30231F",
                }}
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@zerobriks.com"
                autoComplete="username"
                required
                disabled={loading}
                style={{
                  width: "100%",
                  height: "44px",
                  padding: "0 14px",
                  borderRadius: "12px",
                  border: "1px solid #E2D5C1",
                  backgroundColor: "#FCF9F4",
                  color: "#30231F",
                  fontSize: "13px",
                  outline: "none",
                }}
              />
            </div>

            {/* Password */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <label
                htmlFor="password"
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#30231F",
                }}
              >
                Password
              </label>

              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  style={{
                    width: "100%",
                    height: "44px",
                    padding: "0 68px 0 14px",
                    borderRadius: "12px",
                    border: "1px solid #E2D5C1",
                    backgroundColor: "#FCF9F4",
                    color: "#30231F",
                    fontSize: "13px",
                    outline: "none",
                  }}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  style={{
                    position: "absolute",
                    right: "8px",
                    height: "30px",
                    padding: "0 10px",
                    borderRadius: "8px",
                    border: "1px solid #E2D5C1",
                    backgroundColor: "#FFFFFF",
                    color: "#731311",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                style={{
                  borderRadius: "12px",
                  border: "1px solid rgba(115, 19, 17, 0.25)",
                  backgroundColor: "rgba(115, 19, 17, 0.08)",
                  padding: "11px 14px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  color: "#731311",
                }}
              >
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div
                role="status"
                style={{
                  borderRadius: "12px",
                  border: "1px solid rgba(22, 163, 74, 0.28)",
                  backgroundColor: "rgba(22, 163, 74, 0.1)",
                  padding: "11px 14px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                  color: "#166534",
                }}
              >
                {success}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                height: "46px",
                marginTop: "4px",
                border: "none",
                borderRadius: "999px",
                background: "linear-gradient(135deg, #9D7C2E, #731311)",
                color: "#FFFFFF",
                fontSize: "13.5px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: "0 8px 20px rgba(115, 19, 17, 0.24)",
                opacity: loading ? 0.65 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div
            style={{
              marginTop: "22px",
              paddingTop: "16px",
              borderTop: "1px solid #EFE7DA",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                color: "#897D72",
              }}
            >
              Authorized personnel only. Protected admin access.
            </p>
          </div>
        </div>

        <p
          style={{
            marginTop: "20px",
            textAlign: "center",
            fontSize: "11.5px",
            color: "#897D72",
          }}
        >
          © {new Date().getFullYear()} Zerobriks. All rights reserved.
        </p>
      </div>
    </main>
  );
}
