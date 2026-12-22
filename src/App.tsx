import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Activity, ArrowUpRight, Building2, Compass, Factory, Gem, Globe2, Hammer, Landmark, Leaf, Menu, Pickaxe, Search, Store, Users, Wallet, X, Plus, Coins, Map, BriefcaseBusiness, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { supabase } from "./lib/supabase";

const navigation = [
  { label: "Visão do mundo", icon: Globe2 }, { label: "Territórios", icon: Compass },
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
  const [active, setActive] = useState("Visão do mundo");
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [notice, setNotice] = useState("Explore a demonstração e entre para salvar seus dados no mundo.");
  const [companies, setCompanies] = useState<Company[]>([]);
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [projectName, setProjectName] = useState("");

  const totalResources = useMemo(() => deposits.reduce((sum, item) => sum + Number(item.remaining_quantity || 0), 0), [deposits]);

  async function loadWorld(currentUser: User | null) {
    const [companyResult, territoryResult, depositResult, projectResult] = await Promise.all([
      supabase.from("companies").select("id,name,sector,status").order("created_at", { ascending: false }),
      supabase.from("territories").select("id,name,biome,status").order("created_at", { ascending: false }),
      supabase.from("resource_deposits").select("id,resource_type,remaining_quantity,estimated_quantity"),
      supabase.from("construction_projects").select("id,name,status,budget").order("created_at", { ascending: false }),
    ]);
    if (companyResult.error) setNotice("Não foi possível carregar empresas: " + companyResult.error.message);
    else setCompanies(companyResult.data || []);
    if (territoryResult.error) setNotice("Não foi possível carregar territórios: " + territoryResult.error.message);
    else setTerritories(territoryResult.data || []);
    if (depositResult.error) setNotice("Não foi possível carregar depósitos: " + depositResult.error.message);
    else setDeposits(depositResult.data || []);
    if (projectResult.error) setNotice("Não foi possível carregar construções: " + projectResult.error.message);
    else setProjects(projectResult.data || []);
    if (currentUser) setNotice("Conectado ao mundo online. Seus dados são carregados do Supabase.");
  }

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setUser(data.session?.user ?? null);
      void loadWorld(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      void loadWorld(session?.user ?? null);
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
    if (authMode === "signup" && !result.data.session) {
      setNotice("Conta criada. Confira seu e-mail para confirmar o cadastro antes de entrar.");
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
    setNotice(authMode === "signup" ? "Conta criada e conectada!" : "Login realizado com sucesso.");
    await loadWorld(result.data.user ?? null);
  }

  async function createCompany() {
    const name = companyName.trim();
    if (!user) { setAuthOpen(true); setNotice("Entre na sua conta para registrar uma empresa."); return; }
    if (!name) return;
    const { error } = await supabase.from("companies").insert({ owner_id: user.id, name, sector: "Geral", status: "active" });
    if (error) setNotice("Não foi possível registrar: " + error.message);
    else { setCompanyName(""); setNotice("Empresa registrada no banco de dados."); await loadWorld(user); }
  }

  async function createProject() {
    if (!user) { setAuthOpen(true); setNotice("Entre na sua conta para criar um projeto."); return; }
    const owned = companies.find(company => company.status === "active");
    if (!owned) { setNotice("Registre uma empresa primeiro. O projeto precisa pertencer a uma empresa sua."); return; }
    const name = projectName.trim();
    if (!name) return;
    const { error } = await supabase.from("construction_projects").insert({ company_id: owned.id, name, status: "planned", budget: 0 });
    if (error) setNotice("Não foi possível criar o projeto: " + error.message);
    else { setProjectName(""); setNotice("Projeto salvo no Supabase."); await loadWorld(user); }
  }

  const count = (value: number) => value.toLocaleString("pt-BR");
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Globe2 size={21}/></div><div><strong>LIFE SIMULATOR</strong><span>ONLINE WORLD</span></div><button className="icon-button mobile-close" onClick={()=>setMenuOpen(false)} aria-label="Fechar menu"><X size={19}/></button></div>
      <div className="world-status"><span className="status-dot"/> MUNDO EM FORMAÇÃO</div>
      <div className="nav-caption">NAVEGAÇÃO</div>
      <nav>{navigation.map(({label,icon:Icon})=><button key={label} className={`nav-item ${active===label?"active":""}`} onClick={()=>{setActive(label);setMenuOpen(false)}}><Icon size={18}/><span>{label}</span>{active===label&&<span className="active-mark"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="era-card"><span className="era-icon"><Leaf size={17}/></span><div><small>ERA ATUAL</small><strong>Primitiva</strong></div><span className="era-number">01</span></div><p>Uma civilização começa com as decisões dos seus habitantes.</p></div>
    </aside>
    {menuOpen&&<button className="scrim" onClick={()=>setMenuOpen(false)} aria-label="Fechar navegação"/>}
    <main className="main-content">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMenuOpen(true)} aria-label="Abrir menu"><Menu size={21}/></button><div className="breadcrumb">MUNDO <span>/</span> <strong>{active.toUpperCase()}</strong></div><div className="top-actions"><div className="server-pill"><span className="status-dot"/> {user ? "CONECTADO" : "MODO VISITANTE"}</div>{user ? <button className="auth-button" onClick={()=>void supabase.auth.signOut()}><LogOut size={15}/> Sair</button> : <button className="auth-button" onClick={()=>setAuthOpen(true)}><LogIn size={15}/> Entrar</button>}</div></header>
      <div className="page">
        <section className="welcome-row"><div><div className="eyebrow">O COMEÇO DE UMA CIVILIZAÇÃO</div><h1>{active==="Visão do mundo"?"O mundo começa aqui.":active}</h1><p>Um universo construído, administrado e transformado pelos próprios jogadores.</p></div><div className="date-chip"><Activity size={15}/> ONLINE · V0.3</div></section>
        {notice && <div className="notice"><span className="status-dot"/>{notice}</div>}
        {active==="Visão do mundo" && <>
          <section className="hero"><div className="hero-content"><div className="hero-label"><span/> NOVO MUNDO · ERA 01</div><h2>Antes das cidades,<br/><em>existem possibilidades.</em></h2><p>Terras inexploradas. Recursos desconhecidos. Uma economia ainda por nascer. O futuro desta civilização depende de quem decidir construí-la.</p><button className="primary-button" onClick={()=>setActive("Territórios")}>Explorar o mundo <ArrowUpRight size={17}/></button></div><div className="hero-coordinate">WORLD SECTOR 001 <span>·</span> UNDEVELOPED</div></section>
          <section className="stats-grid"><div className="stat-card"><Map/><span>TERRITÓRIOS NO BANCO</span><strong>{count(territories.length)}</strong></div><div className="stat-card"><Gem/><span>RECURSOS REGISTRADOS</span><strong>{count(totalResources)}</strong></div><div className="stat-card"><BriefcaseBusiness/><span>EMPRESAS</span><strong>{count(companies.length)}</strong></div><div className="stat-card"><Hammer/><span>PROJETOS</span><strong>{count(projects.length)}</strong></div></section>
          <section className="section-heading"><div><div className="eyebrow">PRIMEIRAS OPORTUNIDADES</div><h2>Um mundo por desenvolver</h2></div><span>DADOS DO SUPABASE</span></section>
          <section className="feature-grid">{[{title:"Terras para explorar",detail:"Consulte territórios cadastrados no mundo.",icon:Compass,tag:"Mundo",page:"Territórios"},{title:"Recursos naturais",detail:"Acompanhe depósitos registrados no banco.",icon:Gem,tag:"Exploração",page:"Recursos"},{title:"Primeiras empresas",detail:"Registre negócios associados à sua conta.",icon:Factory,tag:"Economia",page:"Empresas"}].map(({title,detail,icon:Icon,tag,page},index)=><article className="feature-card" key={title}><div className="feature-top"><span className="feature-icon"><Icon size={20}/></span><span className="feature-tag">{tag}</span></div><div className="feature-index">0{index+1}</div><h3>{title}</h3><p>{detail}</p><button onClick={()=>setActive(page)}>Acessar seção <ArrowUpRight size={15}/></button></article>)}</section>
        </>}
        {active==="Territórios" && <section className="module-panel"><div className="module-title"><Compass/><div><h2>Territórios do mundo</h2><p>Regiões cadastradas no banco de dados.</p></div></div>{territories.length ? <div className="company-list">{territories.map(t=><div className="company-row" key={t.id}><span className="feature-icon"><Map size={17}/></span><div><strong>{t.name}</strong><small>{t.biome || "Bioma não definido"} · {t.status}</small></div></div>)}</div> : <div className="empty-state"><Globe2 size={35}/><strong>Nenhum território cadastrado ainda</strong><span>O mundo está pronto para receber os primeiros territórios.</span></div>}</section>}
        {active==="Recursos" && <section className="module-panel"><div className="module-title"><Gem/><div><h2>Depósitos naturais</h2><p>Quantidades consultadas diretamente no Supabase.</p></div></div>{deposits.length ? <div className="resource-list">{deposits.map(d=><div className="resource-row" key={d.id}><div><strong>{d.resource_type}</strong><small>Depósito registrado</small></div><strong>{count(Number(d.remaining_quantity))} un.</strong><strong>de {count(Number(d.estimated_quantity))}</strong></div>)}</div> : <div className="empty-state"><Pickaxe size={35}/><strong>Nenhum depósito cadastrado</strong><span>Os depósitos serão adicionados quando o sistema de exploração for implementado.</span></div>}</section>}
        {active==="Empresas" && <section className="module-panel"><div className="module-title"><Building2/><div><h2>Empresas do mundo</h2><p>Cadastre uma empresa vinculada à sua conta.</p></div></div><div className="create-row"><input value={companyName} onChange={e=>setCompanyName(e.target.value)} placeholder="Nome da nova empresa" onKeyDown={e=>e.key==="Enter"&&void createCompany()}/><button className="primary-button" onClick={()=>void createCompany()}><Plus size={16}/> Registrar</button></div><div className="company-list">{companies.length ? companies.map(company=><div className="company-row" key={company.id}><span className="feature-icon"><Building2 size={17}/></span><div><strong>{company.name}</strong><small>{company.sector || "Setor geral"} · {company.status}</small></div><span className="feature-tag">ONLINE</span></div>) : <p className="muted-note">Nenhuma empresa registrada. Entre na sua conta para criar a primeira.</p>}</div></section>}
        {active==="Indústrias" && <section className="module-panel"><div className="module-title"><Factory/><div><h2>Indústrias e produção</h2><p>Planejamento das cadeias produtivas.</p></div></div><div className="flow-chain"><div>Extração<strong>Minério e madeira</strong></div><ArrowUpRight/><div>Processamento<strong>Matéria-prima</strong></div><ArrowUpRight/><div>Fabricação<strong>Produtos e materiais</strong></div></div><p className="muted-note">A produção automática ainda será implementada no servidor. Esta seção apresenta o fluxo planejado.</p></section>}
        {active==="Mercado" && <section className="module-panel"><div className="module-title"><Store/><div><h2>Mercado</h2><p>O mercado ainda não possui ofertas reais.</p></div></div><div className="empty-state"><Store size={35}/><strong>Mercado em preparação</strong><span>As ofertas serão publicadas por empresas e os preços responderão à oferta e à procura.</span></div></section>}
        {active==="Construções" && <section className="module-panel"><div className="module-title"><Hammer/><div><h2>Projetos de construção</h2><p>O projeto será vinculado à primeira empresa ativa da sua conta.</p></div></div><div className="create-row"><input value={projectName} onChange={e=>setProjectName(e.target.value)} placeholder="Nome do projeto"/><button className="primary-button" onClick={()=>void createProject()}><Plus size={16}/> Criar</button></div><div className="company-list">{projects.length ? projects.map(project=><div className="company-row" key={project.id}><span className="feature-icon"><Hammer size={17}/></span><div><strong>{project.name}</strong><small>{project.status} · orçamento {count(Number(project.budget))}</small></div></div>) : <p className="muted-note">Nenhum projeto cadastrado.</p>}</div></section>}
        {active==="Trabalhadores" && <section className="module-panel"><div className="module-title"><Users/><div><h2>Força de trabalho</h2><p>Profissionais, candidaturas e contratos.</p></div></div><div className="empty-state"><Users size={35}/><strong>Módulo em preparação</strong><span>As tabelas de contratação já existem; o fluxo de candidaturas e salários será construído depois.</span></div></section>}
        {active==="Finanças" && <section className="module-panel"><div className="module-title"><Wallet/><div><h2>Finanças e moeda</h2><p>Proteção inicial contra alterações diretas de saldo.</p></div></div><div className="finance-warning"><ShieldCheck size={25}/><div><strong>Livro financeiro protegido</strong><p>O navegador não pode criar transações nem emitir moeda diretamente. A lógica financeira será executada por serviços confiáveis no servidor.</p></div></div></section>}
        <section className="bottom-grid"><article className="info-panel"><div className="panel-heading"><span><Landmark size={17}/> PRINCÍPIOS DO MUNDO</span><span className="live-label">DESIGN</span></div><div className="principle"><strong>01</strong><div><b>Economia criada pelos jogadores</b><p>Empresas, produtos e mercados surgem das decisões dos participantes.</p></div></div><div className="principle"><strong>02</strong><div><b>Recursos e produção conectados</b><p>Extração, transformação, transporte e comércio formam cadeias produtivas.</p></div></div><div className="principle"><strong>03</strong><div><b>Um mundo persistente</b><p>Construções e operações continuarão avançando com o servidor.</p></div></div></article><article className="quote-panel"><div className="quote-mark">“</div><h3>Ninguém recebe uma civilização pronta. Cada geração constrói a próxima.</h3><span>LIFE SIMULATOR ONLINE · VISÃO DO PROJETO</span><div className="quote-orbit"><Globe2 size={76} strokeWidth={0.7}/></div></article></section>
        <footer><span>LIFE SIMULATOR ONLINE</span><span>SUPABASE CONNECTED · V0.3.0</span></footer>
      </div>
    </main>
    {authOpen && <div className="auth-backdrop" role="presentation" onClick={e=>{if(e.target===e.currentTarget)setAuthOpen(false)}}><section className="auth-card"><button className="auth-close" onClick={()=>setAuthOpen(false)} aria-label="Fechar"><X/></button><div className="brand-mark"><Globe2 size={22}/></div><div className="eyebrow">SUA CONTA NO MUNDO</div><h2>{authMode==="login"?"Entrar no mundo":"Criar conta"}</h2><p>Use seu e-mail para salvar seu perfil e suas empresas.</p><label>E-mail</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com"/><label>Senha</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres"/><button className="primary-button auth-submit" disabled={authBusy || !email.trim() || password.length<6} onClick={()=>void submitAuth()}>{authBusy?"Aguarde...":authMode==="login"?"Entrar":"Criar conta"}</button><button className="auth-switch" onClick={()=>setAuthMode(authMode==="login"?"signup":"login")}>{authMode==="login"?"Ainda não tem conta? Criar conta":"Já tem conta? Entrar"}</button></section></div>}
  </div>;
}
