import { useMemo, useState } from "react";
import { Compass, Gem, Leaf, Mountain, Pickaxe, Trees, Waves } from "lucide-react";

type Terrain = "grass" | "forest" | "rock" | "water" | "hill";
type Tile = { col: number; row: number; terrain: Terrain; resource?: string };

const terrainColors: Record<Terrain, string> = {
  grass: "#638b55",
  forest: "#416d49",
  rock: "#777b72",
  water: "#397a91",
  hill: "#8b9560",
};

function makeTile(col: number, row: number): Tile {
  const n = (col * 17 + row * 31 + col * row * 7) % 23;
  let terrain: Terrain = n < 4 ? "forest" : n < 7 ? "hill" : n === 9 ? "rock" : n === 13 ? "water" : "grass";
  if ((col === 7 || col === 8) && row > 1 && row < 8) terrain = "water";
  if (row === 4 && col > 8 && col < 13) terrain = "rock";
  const resource = n === 9 ? "Pedra" : n === 16 ? "Madeira" : n === 20 ? "Ferro" : undefined;
  return { col, row, terrain, resource };
}

function tree(x: number, y: number, scale = 1) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} pointerEvents="none">
    <path d="M0 0 L0 10" stroke="#493e2b" strokeWidth="3" />
    <path d="M0 -24 L-13 -5 L-7 -5 L-17 7 L17 7 L7 -5 L13 -5 Z" fill="#234b34" stroke="#193b2a" strokeWidth="1.5"/>
    <path d="M0 -22 L-8 -8 L0 -11 L8 -7 Z" fill="#5c9360" opacity=".8"/>
  </g>;
}

export function IsometricWorldMap() {
  const [selected, setSelected] = useState<Tile | null>(null);
  const [showResources, setShowResources] = useState(true);
  const tiles = useMemo(() => Array.from({ length: 10 }, (_, row) =>
    Array.from({ length: 14 }, (_, col) => makeTile(col, row))
  ).flat(), []);

  const tileCenter = (col: number, row: number) => ({
    x: 450 + (col - row) * 29,
    y: 54 + (col + row) * 14,
  });

  return <section className="world-screen">
    <div className="world-map-top">
      <div className="world-map-heading">
        <span className="world-live-dot"/> <span>MAPA MUNDIAL</span>
        <i/>
        <span className="world-sector">SETOR 001 · TERRA DESCONHECIDA</span>
      </div>
      <div className="world-map-tools">
        <button className={showResources ? "map-tool active" : "map-tool"} onClick={() => setShowResources(v => !v)}><Gem size={14}/> Recursos</button>
        <span className="map-scale">ESCALA 1:1</span>
      </div>
    </div>
    <div className="iso-map-wrap">
      <svg className="iso-map" viewBox="0 0 900 560" role="img" aria-label="Mapa isométrico interativo de uma região selvagem">
        <defs>
          <linearGradient id="map-ground" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#284432"/><stop offset="1" stopColor="#172b24"/>
          </linearGradient>
          <filter id="tile-shadow" x="-30%" y="-30%" width="160%" height="180%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#07120c" floodOpacity=".55"/>
          </filter>
        </defs>
        <rect width="900" height="560" fill="url(#map-ground)"/>
        <path d="M0 430 Q180 340 310 430 T610 400 T900 430 V560 H0Z" fill="#1b342a" opacity=".55"/>
        {tiles.map(tile => {
          const { x, y } = tileCenter(tile.col, tile.row);
          const points = `${x},${y-15} ${x+30},${y} ${x},${y+15} ${x-30},${y}`;
          const selectedHere = selected?.col === tile.col && selected?.row === tile.row;
          return <g key={`${tile.col}-${tile.row}`} className="iso-tile" onClick={() => setSelected(tile)}>
            <polygon points={points} fill={terrainColors[tile.terrain]} stroke={selectedHere ? "#e5ff9d" : "#243e2d"} strokeWidth={selectedHere ? 3 : 1.2} filter="url(#tile-shadow)"/>
            <path d={`M${x-27} ${y+1} L${x} ${y+14} L${x+27} ${y+1}`} fill="none" stroke="#ffffff" opacity=".08"/>
            {tile.terrain === "water" && <path d={`M${x-14} ${y-2} q7 -4 14 0 t14 0`} stroke="#9bd5db" strokeWidth="2" fill="none" opacity=".8" pointerEvents="none"/>}
            {tile.terrain === "forest" && tree(x, y-9, .72)}
            {tile.terrain === "hill" && <g pointerEvents="none"><path d={`M${x-17} ${y+3} L${x-2} ${y-20} L${x+15} ${y+3}Z`} fill="#a5ad76" stroke="#5a704d" strokeWidth="2"/><path d={`M${x-2} ${y-20} L${x+4} ${y-1} L${x-7} ${y-7}Z`} fill="#d1d7a3"/></g>}
            {tile.terrain === "rock" && <g pointerEvents="none"><path d={`M${x-14} ${y+4} L${x-10} ${y-10} L${x+1} ${y-17} L${x+15} ${y-4} L${x+13} ${y+5}Z`} fill="#a5a99b" stroke="#59645b" strokeWidth="2"/><path d={`M${x-10} ${y-10} L${x+1} ${y-17} L${x+4} ${y-4}Z`} fill="#d0d1c5"/></g>}
            {showResources && tile.resource && <g pointerEvents="none"><circle cx={x+17} cy={y-13} r="7" fill="#15251c" stroke="#d6e99b"/><circle cx={x+17} cy={y-13} r="2.5" fill="#e3efb4"/></g>}
            {selectedHere && <circle cx={x} cy={y-1} r="4" fill="#f0ffb8" pointerEvents="none"/>}
          </g>;
        })}
        <g opacity=".85" pointerEvents="none"><path d="M72 75 L72 120 M72 75 L65 89 M72 75 L79 89" stroke="#e4edce" strokeWidth="2" fill="none"/><text x="72" y="65" fill="#dce8ce" fontSize="10" textAnchor="middle">N</text></g>
      </svg>
      <div className="map-corner-label"><Compass size={13}/> EXPLORAÇÃO LIVRE</div>
      <div className="map-coordinate">X: {selected ? selected.col + 1 : "—"} · Y: {selected ? selected.row + 1 : "—"}</div>
    </div>
    <div className="world-map-bottom">
      <div className="map-legend">
        <span><i className="legend-dot forest"/> Floresta</span>
        <span><i className="legend-dot grass"/> Planície</span>
        <span><i className="legend-dot water"/> Água</span>
        <span><i className="legend-dot rock"/> Rocha</span>
      </div>
      <div className="selected-terrain">
        {selected ? <>
          <div className="selected-icon">{selected.terrain === "water" ? <Waves size={17}/> : selected.terrain === "rock" ? <Mountain size={17}/> : selected.terrain === "forest" ? <Trees size={17}/> : selected.resource ? <Pickaxe size={17}/> : <Leaf size={17}/>}</div>
          <div><strong>{selected.resource ? `Área com ${selected.resource}` : selected.terrain === "water" ? "Corpo d'água" : selected.terrain === "forest" ? "Floresta selvagem" : selected.terrain === "rock" ? "Formação rochosa" : selected.terrain === "hill" ? "Terreno elevado" : "Planície aberta"}</strong><small>Coordenadas {selected.col + 1}, {selected.row + 1} · Região ainda não explorada</small></div>
        </> : <><div className="selected-icon"><Compass size={17}/></div><div><strong>Selecione uma região</strong><small>Toque em um terreno para examinar a área.</small></div></>}
      </div>
    </div>
  </section>;
}
