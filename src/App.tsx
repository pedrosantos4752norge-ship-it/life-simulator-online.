import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { LogIn, LogOut, X } from "lucide-react";
import { supabase } from "./lib/supabase";
import { FirstPersonWorld2D } from "./components/FirstPersonWorld2D";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) setUser(data.session?.user ?? null);
    }).catch(() => setNotice("Não foi possível consultar a conta. Você pode continuar como visitante."));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function submitAuth() {
    setBusy(true);
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (result.error) { setNotice(result.error.message); return; }
    if (authMode === "signup" && !result.data.session) {
      setNotice("Conta criada. Confirme seu e-mail para entrar.");
      return;
    }
    if (result.data.user) {
      await supabase.from("player_profiles").upsert({
        user_id: result.data.user.id,
        username: email.trim().split("@")[0].slice(0, 24),
        display_name: email.trim().split("@")[0],
      }, { onConflict: "user_id" });
    }
    setAuthOpen(false);
    setPassword("");
    setNotice("Conta conectada.");
  }

  return <>
    <FirstPersonWorld2D playerName={user?.email?.split("@")[0] || "Explorador"} />
    <div className="survival-account">
      {user
        ? <button onClick={() => void supabase.auth.signOut()}><LogOut size={14}/> SAIR</button>
        : <button onClick={() => setAuthOpen(true)}><LogIn size={14}/> ENTRAR</button>}
    </div>
    {notice && <button className="survival-auth-notice" onClick={() => setNotice("")}>{notice} <X size={13}/></button>}
    {authOpen && <div className="auth-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setAuthOpen(false); }}>
      <section className="auth-card">
        <button className="auth-close" onClick={() => setAuthOpen(false)} aria-label="Fechar"><X/></button>
        <div className="brand-mark">EV</div><div className="eyebrow">TEMPORADA 01 · EVOLUÇÃO</div>
        <h2>{authMode === "login" ? "Entrar no mundo" : "Criar conta"}</h2>
        <p>Conecte sua conta para preparar o salvamento online do seu perfil.</p>
        <label>E-mail</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com"/>
        <label>Senha</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres"/>
        <button className="primary-button auth-submit" disabled={busy || !email.trim() || password.length < 6} onClick={() => void submitAuth()}>{busy ? "Aguarde..." : authMode === "login" ? "Entrar" : "Criar conta"}</button>
        <button className="auth-switch" onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>{authMode === "login" ? "Ainda não tem conta? Criar conta" : "Já tem conta? Entrar"}</button>
      </section>
    </div>}
  </>;
}
