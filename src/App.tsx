import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Activity, Building2, Compass, Factory, Gem, Globe2, Hammer, Leaf, LogIn, LogOut, Menu, Pickaxe, Store, Users, Wallet, X, Plus, ShieldCheck, Trees, MapPinned, Coins, BriefcaseBusiness } from "lucide-react";
import { supabase } from "./lib/supabase";
import { IsometricWorldMap } from "./components/IsometricWorldMap";

const navigation = [
  { label: "Mundo", icon: Globe2 }, { label: "Territórios", icon: Compass },
  { label: "Recursos", icon: Pickaxe }, { label: "Empresas", icon: Building2 },
  { label: "Indústrias", icon: Factory }, { label: "Mercado", icon: Store },
  { label: "Construções", icon: Hammer }, { label: "Trabalhadores", icon: Users },
  { label: "Finanças", icon: Wallet },
];

type Company = { id: string; name: string; sector: string | null; status: string };
type Territory = { id: string; name: string; biome: string | null; status: string };
type Deposit = { id: string; resource_type: string; remaining_quantity: number; estimated_quantity: number };
type Project = { id: string; name: string; status: string; budget: number };

export default function App() {
  const [active, setActive] = useState("Mundo");
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [projectName, setProjectName] = useState("");
  const totalResources = useMemo(() => deposits.reduce((sum, item) => sum + Number(item.remaining_quantity || 0), 0), [deposits]);
  const count = (value: number) => value.toLocaleString("pt-BR");

  async function loadWorld(currentUser: User | null) {
    if (!currentUser) { setCompanies([]); setTerritories([]); setDeposits([]); setProjects([]); return; }
    const [c,t,d,p] = await Promise.all([
      supabase.from("companies").select("id,name,sector,status").order("created_at", { ascending: false }),
      supabase.from("territories").select("id,name,biome,status").order("created_at", { ascending: false }),
      supabase.from("resource_deposits").select("id,resource_type,remaining_quantity,estimated_quantity"),
      supabase.from("construction_projects").select("id,name,status,budget").order("created_at", { ascending: false }),
    ]);
    if (!c.error) setCompanies(c.data || []);
    if (!t.error) setTerritories(t.data || []);
    if (!d.error) setDeposits(d.data || []);
    if (!p.error) setProjects(p.data || []);
    if (c.error || t.error || d.error || p.error) setNotice("Alguns dados ainda não estão disponíveis para esta conta.");
  }

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const current = data.session?.user ?? null;
      setUser(current); void loadWorld(current);
    }).catch(() => setNotice("Não foi possível consultar a sessão. Você pode explorar como visitante."));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user ?? null; setUser(current); void loadWorld(current);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  async function submitAuth() {
    setAuthBusy(true);
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setAuthBusy(false);
    if (result.error) { setNotice(result.error.message); return; }
    if (authMode === "signup" && !result.data.session) { setNotice("Conta criada. Confirme seu e-mail para entrar."); return; }
    if (result.data.user) await supabase.from("player_profiles").upsert({ user_id: result.data.user.id, username: email.trim().split("@")[0].slice(0,24), display_name: email.trim().split("@")[0] }, { onConflict: "user_id" });
    setAuthOpen(false); setPassword(""); setNotice("Você entrou no mundo."); await loadWorld(result.data.user ?? null);
  }
  async function createCompany() {
    if (!user) { setAuthOpen(true); return; }
    const name = companyName.trim(); if (!name) return;
    const { error } = await supabase.from("companies").insert({ owner_id:user.id, name, sector:"Geral", status:"active" });
    setNotice(error ? "Falha ao registrar empresa: "+error.message : "Empresa fundada no mundo.");
    if (!error) { setCompanyName(""); await loadWorld(user); }
  }
  async function createProject() {
    if (!user) { setAuthOpen(true); return; }
    const owned = companies.find(c=>c.status==="active"); const name = projectName.trim();
    if (!owned) { setNotice("Crie uma empresa antes de iniciar uma construção."); return; }
    if (!name) return;
    const { error } = await supabase.from("construction_projects").insert({ company_id:owned.id, name, status:"planned", budget:0 });
    setNotice(error ? "Falha ao criar projeto: "+error.message : "Projeto registrado.");
    if (!error) { setProjectName(""); await loadWorld(user); }
  }

  return <div className="game-shell">
    <IsometricWorldMap />
    <header className="game-topbar">
      <div className="game-brand"><span className="game-brand-icon"><Globe2 size={19}/></span><div><b>LIFE SIMULATOR</b><small>WORLD SERVER · 001</small></div></div>
      <div className="game-world-state"><i/> MUNDO PERSISTENTE <span>·</span> ERA PRIMITIVA</div>
      <div className="game-account">{user ? <button onClick={()=>void supabase.auth.signOut()}><LogOut size={15}/> Sair</button> : <button onClick={()=>setAuthOpen(true)}><LogIn size={15}/> Entrar</button>}</div>
    </header>

    <aside className={`game-rail ${menuOpen ? "rail-open" : ""}`}>
      <button className="rail-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="Menu"><Menu size={19}/></button>
      {navigation.map(({label,icon:Icon})=><button key={label} title={label} className={active===label?"rail-active":""} onClick={()=>{setActive(label);setMenuOpen(false)}}><Icon size={19}/><span>{label}</span></button>)}
    </aside>
    {menuOpen && <button className="game-scrim" onClick={()=>setMenuOpen(false)} aria-label="Fechar menu"/>}

    <div className="game-hud-left">
      <div className="hud-card player-card"><div className="hud-kicker"><Activity size={13}/> STATUS DO MUNDO</div><strong>{user ? "EXPLORADOR ONLINE" : "EXPLORADOR VISITANTE"}</strong><small>{user ? email || "Conta conectada" : "Entre para salvar seu progresso"}</small><div className="hud-divider"/><div className="hud-mini-grid"><span><Trees size={14}/> {count(territories.length)}<small>REGIÕES</small></span><span><Gem size={14}/> {count(totalResources)}<small>RECURSOS</small></span></div></div>
      <div className="hud-card era-hud"><span className="era-symbol"><Leaf size={18}/></span><div><small>TECNOLOGIA ATUAL</small><b>Era primitiva</b></div><strong>01</strong></div>
    </div>

    <div className="game-hud-right">
      <div className="hud-card quick-actions"><div className="hud-kicker"><MapPinned size={13}/> PAINEL DO MUNDO</div><h2>{active==="Mundo"?"Exploração":active}</h2><p>{active==="Mundo"?"Descubra regiões, recursos e oportunidades.":panelDescription(active)}</p>
        {active==="Mundo" && <div className="world-objectives"><div><span>01</span> Explore o território</div><div><span>02</span> Descubra recursos</div><div><span>03</span> Construa sua economia</div></div>}
        {active==="Territórios" && <div className="hud-list">{territories.length ? territories.map(t=><div key={t.id}><Compass size={14}/><span><b>{t.name}</b><small>{t.biome||"Bioma desconhecido"} · {t.status}</small></span></div>) : <p className="hud-empty">Nenhum território descoberto ainda.</p>}</div>}
        {active==="Recursos" && <div className="hud-list">{deposits.length ? deposits.map(d=><div key={d.id}><Gem size={14}/><span><b>{d.resource_type}</b><small>{count(Number(d.remaining_quantity))} / {count(Number(d.estimated_quantity))} unidades</small></span></div>) : <p className="hud-empty">Os depósitos aparecerão conforme a exploração for implementada.</p>}</div>}
        {active==="Empresas" && <><div className="hud-form"><input value={companyName} onChange={e=>setCompanyName(e.target.value)} placeholder="Nome da empresa"/><button onClick={()=>void createCompany()}><Plus size={15}/> Fundar</button></div><div className="hud-list">{companies.map(c=><div key={c.id}><Building2 size={14}/><span><b>{c.name}</b><small>{c.sector||"Geral"} · {c.status}</small></span></div>)}{!companies.length&&<p className="hud-empty">Nenhuma empresa fundada.</p>}</div></>}
        {active==="Indústrias" && <div className="world-objectives"><div><span>1</span> Extração de matéria-prima</div><div><span>2</span> Processamento industrial</div><div><span>3</span> Fabricação de produtos</div></div>}
        {active==="Mercado" && <div className="hud-empty">Mercado em formação. As ofertas e os preços serão definidos pela atividade dos jogadores.</div>}
        {active==="Construções" && <><div className="hud-form"><input value={projectName} onChange={e=>setProjectName(e.target.value)} placeholder="Nome da construção"/><button onClick={()=>void createProject()}><Plus size={15}/> Planejar</button></div><div className="hud-list">{projects.map(p=><div key={p.id}><Hammer size={14}/><span><b>{p.name}</b><small>{p.status} · orçamento {count(Number(p.budget))}</small></span></div>)}{!projects.length&&<p className="hud-empty">Nenhum projeto iniciado.</p>}</div></>}
        {active==="Trabalhadores" && <div className="hud-empty"><BriefcaseBusiness size={20}/> Sistema de profissões, candidaturas e contratos em desenvolvimento.</div>}
        {active==="Finanças" && <div className="finance-hud"><ShieldCheck size={20}/><b>Livro financeiro protegido</b><small>A moeda e as transações serão validadas no servidor.</small></div>}
        <div className="hud-footer"><span><i/> SERVIDOR ATIVO</span><span>V0.4</span></div>
      </div>
      {notice && <button className="hud-notice" onClick={()=>setNotice("")}>{notice}<X size={13}/></button>}
    </div>

    <div className="game-bottom-bar"><div><Compass size={15}/> <span>SETOR 001</span><b>FRONTEIRA SELVAGEM</b></div><div><Coins size={15}/> ECONOMIA EM FORMAÇÃO</div><div><span className="bottom-online"/> {user?"CONECTADO":"MODO VISITANTE"}</div></div>

    {authOpen && <div className="auth-backdrop" role="presentation" onClick={e=>{if(e.target===e.currentTarget)setAuthOpen(false)}}><section className="auth-card"><button className="auth-close" onClick={()=>setAuthOpen(false)} aria-label="Fechar"><X/></button><div className="brand-mark"><Globe2 size={22}/></div><div className="eyebrow">SUA CONTA NO MUNDO</div><h2>{authMode==="login"?"Entrar no mundo":"Criar conta"}</h2><p>Use seu e-mail para salvar seu perfil e suas empresas.</p><label>E-mail</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com"/><label>Senha</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres"/><button className="primary-button auth-submit" disabled={authBusy || !email.trim() || password.length<6} onClick={()=>void submitAuth()}>{authBusy?"Aguarde...":authMode==="login"?"Entrar":"Criar conta"}</button><button className="auth-switch" onClick={()=>setAuthMode(authMode==="login"?"signup":"login")}>{authMode==="login"?"Ainda não tem conta? Criar conta":"Já tem conta? Entrar"}</button></section></div>}
  </div>;
}

function panelDescription(active:string) {
  const descriptions:Record<string,string> = {
    "Territórios":"Consulte regiões já registradas e descubra novas áreas.",
    "Recursos":"Matérias-primas encontradas no território.",
    "Empresas":"Crie organizações e participe da economia.",
    "Indústrias":"Transforme recursos naturais em produtos.",
    "Mercado":"Compre e venda produtos de outros jogadores.",
    "Construções":"Planeje edifícios e obras no mundo persistente.",
    "Trabalhadores":"Profissões, empregos e equipes.",
    "Finanças":"Acompanhe a economia e as transações.",
  };
  return descriptions[active] || "Interaja com o mundo isométrico.";
}
