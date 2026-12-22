import { useState } from "react";
import { Activity, ArrowUpRight, Building2, Compass, Factory, Gem, Globe2, Hammer, Landmark, Leaf, Menu, Pickaxe, Search, Store, Users, Wallet, X } from "lucide-react";

const navigation = [
  { label: "Visão do mundo", icon: Globe2 },
  { label: "Territórios", icon: Compass },
  { label: "Recursos", icon: Pickaxe },
  { label: "Empresas", icon: Building2 },
  { label: "Indústrias", icon: Factory },
  { label: "Mercado", icon: Store },
  { label: "Construções", icon: Hammer },
  { label: "Trabalhadores", icon: Users },
  { label: "Finanças", icon: Wallet },
];

const features = [
  { title: "Terras para explorar", detail: "Regiões ainda não desenvolvidas aguardam os primeiros investimentos.", icon: Compass, tag: "Mundo" },
  { title: "Recursos naturais", detail: "Descubra depósitos, avalie oportunidades e planeje a extração.", icon: Gem, tag: "Exploração" },
  { title: "Primeiras empresas", detail: "Construa cadeias produtivas e estabeleça relações comerciais.", icon: Factory, tag: "Economia" },
];

export default function App() {
  const [active, setActive] = useState("Visão do mundo");
  const [menuOpen, setMenuOpen] = useState(false);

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
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMenuOpen(true)} aria-label="Abrir menu"><Menu size={21}/></button><div className="breadcrumb">MUNDO <span>/</span> <strong>{active.toUpperCase()}</strong></div><div className="top-actions"><div className="server-pill"><span className="status-dot"/> SERVIDOR ONLINE</div><button className="icon-button" aria-label="Pesquisar"><Search size={19}/></button></div></header>
      <div className="page">
        <section className="welcome-row"><div><div className="eyebrow">O COMEÇO DE UMA CIVILIZAÇÃO</div><h1>{active==="Visão do mundo"?"O mundo começa aqui.":active}</h1><p>Um universo construído, administrado e transformado pelos próprios jogadores.</p></div><div className="date-chip"><Activity size={15}/> SIMULAÇÃO EM DESENVOLVIMENTO</div></section>
        <section className="hero"><div className="hero-content"><div className="hero-label"><span/> NOVO MUNDO · ERA 01</div><h2>Antes das cidades,<br/><em>existem possibilidades.</em></h2><p>Terras inexploradas. Recursos desconhecidos. Uma economia ainda por nascer. O futuro desta civilização depende de quem decidir construí-la.</p><button className="primary-button" onClick={()=>setActive("Territórios")}>Explorar o mundo <ArrowUpRight size={17}/></button></div><div className="hero-coordinate">WORLD SECTOR 001 <span>·</span> UNDEVELOPED</div></section>
        <section className="section-heading"><div><div className="eyebrow">PRIMEIRAS OPORTUNIDADES</div><h2>Um mundo por desenvolver</h2></div><span>FASE DE FUNDAÇÃO</span></section>
        <section className="feature-grid">{features.map(({title,detail,icon:Icon,tag},index)=><article className="feature-card" key={title}><div className="feature-top"><span className="feature-icon"><Icon size={20}/></span><span className="feature-tag">{tag}</span></div><div className="feature-index">0{index+1}</div><h3>{title}</h3><p>{detail}</p><button onClick={()=>setActive(index===0?"Territórios":index===1?"Recursos":"Empresas")}>Acessar seção <ArrowUpRight size={15}/></button></article>)}</section>
        <section className="bottom-grid"><article className="info-panel"><div className="panel-heading"><span><Landmark size={17}/> PRINCÍPIOS DO MUNDO</span><span className="live-label">DESIGN</span></div><div className="principle"><strong>01</strong><div><b>Economia criada pelos jogadores</b><p>Empresas, produtos, moedas e mercados surgem das decisões dos participantes.</p></div></div><div className="principle"><strong>02</strong><div><b>Recursos e produção conectados</b><p>Extração, transformação, transporte e comércio formam cadeias produtivas.</p></div></div><div className="principle"><strong>03</strong><div><b>Um mundo persistente</b><p>Construções e operações continuam avançando com o servidor.</p></div></div></article><article className="quote-panel"><div className="quote-mark">“</div><h3>Ninguém recebe uma civilização pronta. Cada geração constrói a próxima.</h3><span>LIFE SIMULATOR ONLINE · VISÃO DO PROJETO</span><div className="quote-orbit"><Globe2 size={76} strokeWidth={0.7}/></div></article></section>
        <footer><span>LIFE SIMULATOR ONLINE</span><span>PROTÓTIPO INICIAL · V0.1.0</span></footer>
      </div>
    </main>
  </div>;
}
