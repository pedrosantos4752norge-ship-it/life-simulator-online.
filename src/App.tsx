import { useMemo, useState } from "react";
import { Activity, ArrowUpRight, Building2, Compass, Factory, Gem, Globe2, Hammer, Landmark, Leaf, Menu, Pickaxe, Search, Store, Users, Wallet, X, Plus, Coins, Map, BriefcaseBusiness } from "lucide-react";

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

const initialResources = [
  { name: "Pedra", amount: 120, price: 8, demand: "Alta" },
  { name: "Madeira", amount: 85, price: 12, demand: "Alta" },
  { name: "Ferro", amount: 24, price: 35, demand: "Média" },
  { name: "Ouro", amount: 8, price: 90, demand: "Baixa" },
  { name: "Diamante", amount: 2, price: 240, demand: "Baixa" },
];

export default function App() {
  const [active, setActive] = useState("Visão do mundo");
  const [menuOpen, setMenuOpen] = useState(false);
  const [resources, setResources] = useState(initialResources);
  const [companies, setCompanies] = useState<string[]>(["Exploração Pioneira"]);
  const [companyName, setCompanyName] = useState("");
  const [notice, setNotice] = useState("Você chegou a um mundo ainda não desenvolvido.");
  const [explored, setExplored] = useState(false);
  const [projects, setProjects] = useState<string[]>([]);

  const totalResources = useMemo(() => resources.reduce((sum, item) => sum + item.amount, 0), [resources]);

  function explore() {
    if (explored) {
      setNotice("Esta região já foi explorada. Procure outro território para descobrir novos depósitos.");
      return;
    }
    setExplored(true);
    setResources(current => current.map(item => item.name === "Ferro" ? { ...item, amount: item.amount + 18 } : item.name === "Pedra" ? { ...item, amount: item.amount + 35 } : item));
    setNotice("Exploração concluída: foram encontrados novos depósitos de pedra e ferro. Os estoques do protótipo foram atualizados.");
  }

  function createCompany() {
    const name = companyName.trim();
    if (!name) return;
    if (companies.some(item => item.toLowerCase() === name.toLowerCase())) {
      setNotice("Já existe uma empresa com esse nome neste protótipo.");
      return;
    }
    setCompanies(current => [...current, name]);
    setCompanyName("");
    setNotice(`A empresa “${name}” foi registrada nesta demonstração local.`);
  }

  function startProject() {
    const name = `Projeto de construção ${projects.length + 1}`;
    setProjects(current => [...current, name]);
    setNotice(`${name} foi criado como rascunho. Materiais, orçamento e prazo ainda serão conectados ao servidor.`);
  }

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
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMenuOpen(true)} aria-label="Abrir menu"><Menu size={21}/></button><div className="breadcrumb">MUNDO <span>/</span> <strong>{active.toUpperCase()}</strong></div><div className="top-actions"><div className="server-pill"><span className="status-dot"/> PROTÓTIPO LOCAL</div><button className="icon-button" aria-label="Pesquisar"><Search size={19}/></button></div></header>
      <div className="page">
        <section className="welcome-row"><div><div className="eyebrow">O COMEÇO DE UMA CIVILIZAÇÃO</div><h1>{active==="Visão do mundo"?"O mundo começa aqui.":active}</h1><p>Um universo construído, administrado e transformado pelos próprios jogadores.</p></div><div className="date-chip"><Activity size={15}/> PROTÓTIPO INTERATIVO V0.2</div></section>
        {notice && <div className="notice"><span className="status-dot"/>{notice}</div>}
        {active==="Visão do mundo" && <>
          <section className="hero"><div className="hero-content"><div className="hero-label"><span/> NOVO MUNDO · ERA 01</div><h2>Antes das cidades,<br/><em>existem possibilidades.</em></h2><p>Terras inexploradas. Recursos desconhecidos. Uma economia ainda por nascer. O futuro desta civilização depende de quem decidir construí-la.</p><button className="primary-button" onClick={()=>setActive("Territórios")}>Explorar o mundo <ArrowUpRight size={17}/></button></div><div className="hero-coordinate">WORLD SECTOR 001 <span>·</span> UNDEVELOPED</div></section>
          <section className="stats-grid"><div className="stat-card"><Map/><span>TERRITÓRIOS DESCOBERTOS</span><strong>{explored?1:0}</strong></div><div className="stat-card"><Gem/><span>UNIDADES DE RECURSOS</span><strong>{totalResources}</strong></div><div className="stat-card"><BriefcaseBusiness/><span>EMPRESAS REGISTRADAS</span><strong>{companies.length}</strong></div><div className="stat-card"><Hammer/><span>PROJETOS INICIADOS</span><strong>{projects.length}</strong></div></section>
          <section className="section-heading"><div><div className="eyebrow">PRIMEIRAS OPORTUNIDADES</div><h2>Um mundo por desenvolver</h2></div><span>FASE DE FUNDAÇÃO</span></section>
          <section className="feature-grid">{[{title:"Terras para explorar",detail:"Investigue regiões e procure depósitos naturais.",icon:Compass,tag:"Mundo",page:"Territórios"},{title:"Recursos naturais",detail:"Acompanhe estoques e valores de referência.",icon:Gem,tag:"Exploração",page:"Recursos"},{title:"Primeiras empresas",detail:"Registre negócios e prepare cadeias produtivas.",icon:Factory,tag:"Economia",page:"Empresas"}].map(({title,detail,icon:Icon,tag,page},index)=><article className="feature-card" key={title}><div className="feature-top"><span className="feature-icon"><Icon size={20}/></span><span className="feature-tag">{tag}</span></div><div className="feature-index">0{index+1}</div><h3>{title}</h3><p>{detail}</p><button onClick={()=>setActive(page)}>Acessar seção <ArrowUpRight size={15}/></button></article>)}</section>
        </>}
        {active==="Territórios" && <section className="module-panel"><div className="module-title"><Compass/><div><h2>Setor 001 — Planície inicial</h2><p>Uma região ainda sem proprietários registrados.</p></div></div><div className="territory-map"><div className="map-grid"><Globe2 size={62}/><strong>SETOR 001</strong><span>{explored?"REGIÃO EXPLORADA":"REGIÃO NÃO EXPLORADA"}</span></div></div><div className="module-actions"><button className="primary-button" onClick={explore}> <Search size={16}/> {explored?"Explorar novamente":"Explorar território"}</button><span>Exploração de demonstração. Posse e compra de terras ainda não estão habilitadas.</span></div></section>}
        {active==="Recursos" && <section className="module-panel"><div className="module-title"><Gem/><div><h2>Recursos naturais</h2><p>Estoques e preços ilustrativos do protótipo.</p></div></div><div className="resource-list">{resources.map(item=><div className="resource-row" key={item.name}><div><strong>{item.name}</strong><small>Demanda {item.demand.toLowerCase()}</small></div><strong>{item.amount} un.</strong><strong>{item.price} créditos</strong></div>)}</div><p className="muted-note">Os preços definitivos deverão reagir à oferta, demanda, utilidade, custo de extração e transporte. Estes valores ainda não representam uma economia online.</p></section>}
        {active==="Empresas" && <section className="module-panel"><div className="module-title"><Building2/><div><h2>Registro de empresas</h2><p>Crie negócios para organizar a futura economia do mundo.</p></div></div><div className="create-row"><input value={companyName} onChange={e=>setCompanyName(e.target.value)} placeholder="Nome da nova empresa" onKeyDown={e=>e.key==="Enter"&&createCompany()}/><button className="primary-button" onClick={createCompany}><Plus size={16}/> Registrar</button></div><div className="company-list">{companies.map((name,i)=><div className="company-row" key={name}><span className="feature-icon"><Building2 size={17}/></span><div><strong>{name}</strong><small>{i===0?"Empresa inicial de demonstração":"Empresa criada neste protótipo"}</small></div><span className="feature-tag">RASCUNHO</span></div>)}</div></section>}
        {active==="Indústrias" && <section className="module-panel"><div className="module-title"><Factory/><div><h2>Indústrias e produção</h2><p>Planejamento de cadeias produtivas.</p></div></div><div className="flow-chain"><div>Extração<strong>Minério e madeira</strong></div><ArrowUpRight/><div>Processamento<strong>Matéria-prima</strong></div><ArrowUpRight/><div>Fabricação<strong>Produtos e materiais</strong></div></div><p className="muted-note">As fábricas ainda não produzem automaticamente. Receitas, consumo de insumos, funcionários e tempo real serão implementados na etapa de simulação.</p></section>}
        {active==="Mercado" && <section className="module-panel"><div className="module-title"><Store/><div><h2>Mercado de recursos</h2><p>Referências iniciais de preços — não são transações reais.</p></div></div><div className="resource-list">{resources.map(item=><div className="resource-row" key={item.name}><div><strong>{item.name}</strong><small>Oferta simulada: {item.amount} unidades</small></div><strong>{item.price} créditos</strong><span className="feature-tag">INDICATIVO</span></div>)}</div><p className="muted-note">No sistema final, excesso de oferta tende a reduzir preços; escassez e procura podem elevá-los. Nenhum crédito tem valor monetário real.</p></section>}
        {active==="Construções" && <section className="module-panel"><div className="module-title"><Hammer/><div><h2>Projetos de construção</h2><p>Registre projetos preliminares para a futura contratação de empresas.</p></div></div><button className="primary-button" onClick={startProject}><Plus size={16}/> Criar projeto de rascunho</button><div className="company-list">{projects.length===0?<p className="muted-note">Nenhum projeto criado.</p>:projects.map(name=><div className="company-row" key={name}><span className="feature-icon"><Hammer size={17}/></span><div><strong>{name}</strong><small>Aguardando orçamento e materiais</small></div><span className="feature-tag">RASCUNHO</span></div>)}</div></section>}
        {active==="Trabalhadores" && <section className="module-panel"><div className="module-title"><Users/><div><h2>Força de trabalho</h2><p>Estrutura planejada para profissionais e trabalhadores controlados pelo mundo.</p></div></div><div className="empty-state"><Users size={35}/><strong>Cadastro de trabalhadores em preparação</strong><span>Perfis profissionais, currículos, candidaturas, contratação e salários serão conectados ao sistema de contas.</span></div></section>}
        {active==="Finanças" && <section className="module-panel"><div className="module-title"><Wallet/><div><h2>Finanças e moeda</h2><p>Regras econômicas ainda em fase de desenho.</p></div></div><div className="finance-warning"><Coins size={25}/><div><strong>Sem saldo real ou moeda emitida</strong><p>O protótipo não cria dinheiro nem processa pagamentos. A emissão monetária, o banco central do mundo, os registros contábeis e os limites de crédito precisam ser definidos antes de ativar a economia.</p></div></div></section>}
        <section className="bottom-grid"><article className="info-panel"><div className="panel-heading"><span><Landmark size={17}/> PRINCÍPIOS DO MUNDO</span><span className="live-label">DESIGN</span></div><div className="principle"><strong>01</strong><div><b>Economia criada pelos jogadores</b><p>Empresas, produtos e mercados surgem das decisões dos participantes.</p></div></div><div className="principle"><strong>02</strong><div><b>Recursos e produção conectados</b><p>Extração, transformação, transporte e comércio formam cadeias produtivas.</p></div></div><div className="principle"><strong>03</strong><div><b>Um mundo persistente</b><p>Construções e operações continuarão avançando com o servidor.</p></div></div></article><article className="quote-panel"><div className="quote-mark">“</div><h3>Ninguém recebe uma civilização pronta. Cada geração constrói a próxima.</h3><span>LIFE SIMULATOR ONLINE · VISÃO DO PROJETO</span><div className="quote-orbit"><Globe2 size={76} strokeWidth={0.7}/></div></article></section>
        <footer><span>LIFE SIMULATOR ONLINE</span><span>PROTÓTIPO INTERATIVO · V0.2.0</span></footer>
      </div>
    </main>
  </div>;
}
