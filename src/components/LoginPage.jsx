import React, { useState } from "react";
import { authenticate } from "../data/auth";

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    const user = authenticate(email, password);
    setLoading(false);
    if (user) {
      onLogin(user);
    } else {
      setError("E-mail ou senha incorretos.");
    }
  };

  const fillDemo = (role) => {
    if (role === "user") {
      setEmail("usuario@demo.com");
      setPassword("123456");
    } else {
      setEmail("dono@demo.com");
      setPassword("123456");
    }
    setError("");
  };

  return (
    <div className="login-screen">
      <div className="login-left">
        <div className="login-brand">
          <span className="logo-dot-lg" />
          <span className="login-brand-name">DiskDesk</span>
        </div>
        <div className="login-tagline">
          <h1>O espaço certo,<br />na hora certa.</h1>
          <p>Encontre e reserve coworkings em Recife com poucos cliques.</p>
        </div>
        <div className="login-dots-art">
          {Array.from({ length: 35 }).map((_, i) => (
            <span key={i} className="dot-art" style={{ animationDelay: `${(i * 0.08).toFixed(2)}s` }} />
          ))}
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2 className="login-title">Entrar</h2>
          <p className="login-sub">Acesse sua conta para continuar</p>

          {/* Demo shortcuts */}
          <div className="demo-shortcuts">
            <span className="demo-label">Acessar como demo:</span>
            <div className="demo-btns">
              <button type="button" className="demo-btn" onClick={() => fillDemo("user")}>
                👤 Usuário
              </button>
              <button type="button" className="demo-btn" onClick={() => fillDemo("owner")}>
                🏢 Proprietário
              </button>
            </div>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="lf-group">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="lf-group">
              <label htmlFor="password">Senha</label>
              <div className="pass-wrap">
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="pass-toggle"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPass ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && <p className="login-error">{error}</p>}

            <button type="submit" className={`btn-login ${loading ? "loading" : ""}`} disabled={loading}>
              {loading ? <><span className="spinner" /> Verificando...</> : "Entrar"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
