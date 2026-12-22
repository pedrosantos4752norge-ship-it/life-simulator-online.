import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

type ResourceKind = "wood" | "stone" | "fiber" | "berries";
type WorldObject = { id: string; kind: ResourceKind; x: number; y: number; amount: number; collected: boolean };
type Player = { x: number; y: number; angle: number; stamina: number };
type Survival = { health: number; hunger: number; thirst: number };
type Inventory = Record<ResourceKind | "rope" | "kit", number>;

const MAP = [
  "111111111111111111",
  "100000000000000001",
  "100000000000000001",
  "100010000000100001",
  "100010000000100001",
  "100000000000000001",
  "100000010000000001",
  "100000010000000001",
  "100000000000000001",
  "100001000000010001",
  "100001000000010001",
  "100000000000000001",
  "100000000100000001",
  "100000000100000001",
  "100000000000000001",
  "100000000000000001",
  "100000000000000001",
  "111111111111111111",
];

const START_OBJECTS: WorldObject[] = [
  { id: "tree-1", kind: "wood", x: 5.4, y: 2.8, amount: 3, collected: false },
  { id: "tree-2", kind: "wood", x: 8.4, y: 4.5, amount: 3, collected: false },
  { id: "tree-3", kind: "wood", x: 13.5, y: 6.5, amount: 3, collected: false },
  { id: "rock-1", kind: "stone", x: 3.4, y: 7.2, amount: 2, collected: false },
  { id: "rock-2", kind: "stone", x: 11.3, y: 11.5, amount: 2, collected: false },
  { id: "fiber-1", kind: "fiber", x: 6.5, y: 11.2, amount: 4, collected: false },
  { id: "fiber-2", kind: "fiber", x: 14.2, y: 13.2, amount: 4, collected: false },
  { id: "berry-1", kind: "berries", x: 9.2, y: 8.2, amount: 3, collected: false },
  { id: "berry-2", kind: "berries", x: 3.2, y: 14.2, amount: 3, collected: false },
];

const EMPTY_INVENTORY: Inventory = { wood: 0, stone: 0, fiber: 0, berries: 0, rope: 0, kit: 0 };
const LABELS: Record<ResourceKind | "rope" | "kit", string> = {
  wood: "Madeira", stone: "Pedra", fiber: "Fibras", berries: "Frutas", rope: "Corda", kit: "Kit de coleta",
};

function wrapAngle(value: number) {
  while (value > Math.PI) value -= Math.PI * 2;
  while (value < -Math.PI) value += Math.PI * 2;
  return value;
}

function isWall(x: number, y: number) {
  const row = MAP[Math.floor(y)];
  return !row || row[Math.floor(x)] !== "0";
}

export function FirstPersonWorld2D({ playerName = "Explorador" }: { playerName?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<Player>({ x: 2.5, y: 2.5, angle: 0.12, stamina: 100 });
  const objectsRef = useRef<WorldObject[]>(START_OBJECTS.map((o) => ({ ...o })));
  const keysRef = useRef<Record<string, boolean>>({});
  const lastFrameRef = useRef(0);
  const elapsedRef = useRef(0);
  const [inventory, setInventory] = useState<Inventory>(EMPTY_INVENTORY);
  const [survival, setSurvival] = useState<Survival>({ health: 100, hunger: 100, thirst: 100 });
  const [stamina, setStamina] = useState(100);
  const [message, setMessage] = useState("Explore a floresta e encontre seus primeiros materiais.");
  const [nearby, setNearby] = useState<WorldObject | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [dayTime, setDayTime] = useState(8);
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [loadedSave, setLoadedSave] = useState(false);
  const hudUpdateRef = useRef(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("evolucao-season-01-save");
      if (raw) {
        const data = JSON.parse(raw);
        if (data.inventory) setInventory({ ...EMPTY_INVENTORY, ...data.inventory });
        if (data.survival) setSurvival(data.survival);
        if (Array.isArray(data.collectedIds)) {
          setCollectedIds(data.collectedIds);
          objectsRef.current = objectsRef.current.map((o) => ({ ...o, collected: data.collectedIds.includes(o.id) }));
        }
        if (data.player && Number.isFinite(data.player.x) && Number.isFinite(data.player.y)) {
          playerRef.current.x = data.player.x;
          playerRef.current.y = data.player.y;
          playerRef.current.angle = data.player.angle || 0;
        }
        setSaved(true);
      }
    } catch {
      try { localStorage.removeItem("evolucao-season-01-save"); } catch { /* storage unavailable */ }
    } finally {
      setLoadedSave(true);
    }
  }, []);

  useEffect(() => {
    if (!loadedSave) return;
    try {
      localStorage.setItem("evolucao-season-01-save", JSON.stringify({
        inventory, survival, collectedIds,
        player: { x: playerRef.current.x, y: playerRef.current.y, angle: playerRef.current.angle },
      }));
    } catch { /* storage unavailable */ }
  }, [inventory, survival, collectedIds, loadedSave]);

  const getTarget = useCallback(() => {
    const p = playerRef.current;
    let best: WorldObject | null = null;
    let bestDistance = 2.6;
    for (const object of objectsRef.current) {
      if (object.collected) continue;
      const dx = object.x - p.x;
      const dy = object.y - p.y;
      const distance = Math.hypot(dx, dy);
      const direction = Math.atan2(dy, dx);
      if (distance < bestDistance && Math.abs(wrapAngle(direction - p.angle)) < 0.48) {
        best = object;
        bestDistance = distance;
      }
    }
    return best;
  }, []);

  const interact = useCallback(() => {
    const target = getTarget();
    if (!target) {
      setMessage("Não há recursos próximos à sua frente.");
      return;
    }
    target.collected = true;
    setInventory((old) => ({ ...old, [target.kind]: old[target.kind] + target.amount }));
    setCollectedIds((old) => [...old, target.id]);
    setMessage(`Você coletou ${target.amount} unidade(s) de ${LABELS[target.kind].toLowerCase()}.`);
    setNearby(null);
  }, [getTarget]);

  const craft = useCallback((item: "rope" | "kit") => {
    if (item === "rope") {
      if (inventory.fiber < 3) { setMessage("Faltam 3 fibras vegetais para fabricar uma corda."); return; }
      setInventory((old) => ({ ...old, fiber: old.fiber - 3, rope: old.rope + 1 }));
      setMessage("Corda fabricada! Você avançou na cadeia de fabricação.");
      return;
    }
    if (inventory.wood < 2 || inventory.stone < 2 || inventory.rope < 1) {
      setMessage("Para fabricar o kit de coleta: 2 madeiras, 2 pedras e 1 corda.");
      return;
    }
    setInventory((old) => ({ ...old, wood: old.wood - 2, stone: old.stone - 2, rope: old.rope - 1, kit: old.kit + 1 }));
    setMessage("Kit de coleta fabricado! Novas possibilidades de coleta serão adicionadas.");
  }, [inventory]);

  const eat = useCallback(() => {
    if (inventory.berries < 1) { setMessage("Você não tem frutas para comer."); return; }
    setInventory((old) => ({ ...old, berries: old.berries - 1 }));
    setSurvival((s) => ({ ...s, hunger: Math.min(100, s.hunger + 28) }));
    setMessage("Você comeu frutas e recuperou parte da fome.");
  }, [inventory]);

  const drink = useCallback(() => {
    const p = playerRef.current;
    const nearWater = Math.hypot(p.x - 10.8, p.y - 15.1) < 3.2;
    if (!nearWater) { setMessage("Procure o lago ao sul para coletar água."); return; }
    setSurvival((s) => ({ ...s, thirst: Math.min(100, s.thirst + 35) }));
    setMessage("Você bebeu água do lago.");
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift", "e", "i"].includes(key)) event.preventDefault();
      keysRef.current[key] = true;
      if (key === "e" && !event.repeat) interact();
      if (key === "i" && !event.repeat) setShowInventory((v) => !v);
    };
    const onKeyUp = (event: KeyboardEvent) => { keysRef.current[event.key.toLowerCase()] = false; };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => { window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp); };
  }, [interact]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;
    let frame = 0;
    const render = (timestamp: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = width;
      const h = height;
      const p = playerRef.current;
      const delta = Math.min((timestamp - (lastFrameRef.current || timestamp)) / 1000, 0.05);
      lastFrameRef.current = timestamp;
      elapsedRef.current += delta;

      const forward = (keysRef.current.w || keysRef.current.arrowup ? 1 : 0) - (keysRef.current.s || keysRef.current.arrowdown ? 1 : 0);
      const strafe = (keysRef.current.d ? 1 : 0) - (keysRef.current.a ? 1 : 0);
      const turn = (keysRef.current.arrowright ? 1 : 0) - (keysRef.current.arrowleft ? 1 : 0);
      const running = !!keysRef.current.shift && p.stamina > 1;
      const speed = running ? 2.35 : 1.45;
      p.angle += turn * 1.9 * delta;
      const moveX = (Math.cos(p.angle) * forward + Math.cos(p.angle + Math.PI / 2) * strafe) * speed * delta;
      const moveY = (Math.sin(p.angle) * forward + Math.sin(p.angle + Math.PI / 2) * strafe) * speed * delta;
      if (!isWall(p.x + moveX, p.y)) p.x += moveX;
      if (!isWall(p.x, p.y + moveY)) p.y += moveY;
      if (running && forward !== 0) p.stamina = Math.max(0, p.stamina - 20 * delta);
      else p.stamina = Math.min(100, p.stamina + 13 * delta);
      if (timestamp - hudUpdateRef.current > 120) {
        hudUpdateRef.current = timestamp;
        setIsRunning(running && forward !== 0);
        setStamina(Math.round(p.stamina));
        const target = getTarget();
        setNearby((old) => old?.id === target?.id ? old : target);
      }

      if (elapsedRef.current > 18) {
        elapsedRef.current = 0;
        setSurvival((s) => {
          const hunger = Math.max(0, s.hunger - 1.6);
          const thirst = Math.max(0, s.thirst - 2.2);
          return { health: hunger === 0 || thirst === 0 ? Math.max(0, s.health - 2) : Math.min(100, s.health + (s.health < 100 ? 0.15 : 0)), hunger, thirst };
        });
        setDayTime((t) => (t + 0.22) % 24);
      }
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      sky.addColorStop(0, "#6b9b9b");
      sky.addColorStop(1, "#d2c9a2");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.52);
      const ground = ctx.createLinearGradient(0, h * 0.45, 0, h);
      ground.addColorStop(0, "#7a7650");
      ground.addColorStop(1, "#293c29");
      ctx.fillStyle = ground;
      ctx.fillRect(0, h * 0.45, w, h * 0.55);
      ctx.fillStyle = "#d7d29b";
      ctx.beginPath(); ctx.arc(w * 0.78, h * 0.19, Math.max(13, w * 0.018), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#718d69";
      ctx.fillRect(0, h * 0.46, w, 2);

      const rays = Math.max(120, Math.floor(w * 0.42));
      const depthBuffer = new Float32Array(rays);
      const fov = Math.PI / 3;
      for (let i = 0; i < rays; i++) {
        const rayAngle = p.angle - fov / 2 + (i / rays) * fov;
        const rayX = Math.cos(rayAngle);
        const rayY = Math.sin(rayAngle);
        let distance = 0.04;
        let hitX = 0;
        let hitY = 0;
        while (distance < 18) {
          hitX = p.x + rayX * distance;
          hitY = p.y + rayY * distance;
          if (isWall(hitX, hitY)) break;
          distance += 0.035;
        }
        const corrected = distance * Math.cos(rayAngle - p.angle);
        depthBuffer[i] = corrected;
        const wallHeight = Math.min(h * 1.7, h * 0.82 / Math.max(0.12, corrected));
        const stripeW = w / rays + 1;
        const top = h * 0.5 - wallHeight * 0.5;
        const shade = Math.max(35, 155 - corrected * 11);
        const texture = Math.floor((hitX * 13 + hitY * 17) % 4);
        ctx.fillStyle = `rgb(${Math.floor(shade * 0.64 + texture * 5)},${Math.floor(shade * 0.73 + texture * 4)},${Math.floor(shade * 0.53 + texture * 3)})`;
        ctx.fillRect(i * stripeW, top, stripeW + 1, wallHeight);
        ctx.fillStyle = "rgba(18,25,17,.17)";
        ctx.fillRect(i * stripeW, top, 1, wallHeight);
      }

      const visible = objectsRef.current.filter((o) => !o.collected).map((o) => {
        const dx = o.x - p.x;
        const dy = o.y - p.y;
        return { object: o, distance: Math.hypot(dx, dy), angle: wrapAngle(Math.atan2(dy, dx) - p.angle) };
      }).filter((o) => Math.abs(o.angle) < fov * 0.65 && o.distance < 12).sort((a, b) => b.distance - a.distance);
      for (const item of visible) {
        const screenX = (0.5 + item.angle / fov) * w;
        const rayIndex = Math.max(0, Math.min(rays - 1, Math.floor((screenX / w) * rays)));
        if (item.distance > depthBuffer[rayIndex] + 0.15) continue;
        const size = Math.min(h * 0.8, h * 0.72 / item.distance);
        const baseY = h * 0.5 + size * 0.48;
        if (item.object.kind === "wood") {
          ctx.fillStyle = "#493a27"; ctx.fillRect(screenX - size * .09, baseY - size * .48, size * .18, size * .48);
          ctx.fillStyle = "#315d37"; ctx.beginPath(); ctx.arc(screenX, baseY - size * .58, size * .29, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#4f7b45"; ctx.beginPath(); ctx.arc(screenX - size * .12, baseY - size * .66, size * .18, 0, Math.PI * 2); ctx.fill();
        } else if (item.object.kind === "stone") {
          ctx.fillStyle = "#777d72"; ctx.beginPath(); ctx.ellipse(screenX, baseY - size * .13, size * .27, size * .17, -.1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#a7aa9a"; ctx.beginPath(); ctx.ellipse(screenX - size * .07, baseY - size * .2, size * .13, size * .08, -.2, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = item.object.kind === "berries" ? "#365b35" : "#4b7841";
          ctx.beginPath(); ctx.ellipse(screenX, baseY - size * .12, size * .2, size * .13, 0, 0, Math.PI * 2); ctx.fill();
          if (item.object.kind === "berries") {
            ctx.fillStyle = "#b84f43"; ctx.beginPath(); ctx.arc(screenX - size * .08, baseY - size * .17, size * .045, 0, Math.PI * 2); ctx.arc(screenX + size * .07, baseY - size * .14, size * .045, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.strokeStyle = "#a3c56d"; ctx.lineWidth = Math.max(1, size * .035);
            ctx.beginPath(); ctx.moveTo(screenX, baseY); ctx.lineTo(screenX - size * .1, baseY - size * .27); ctx.moveTo(screenX, baseY); ctx.lineTo(screenX + size * .13, baseY - size * .3); ctx.stroke();
          }
        }
      }
      // Gentle first-person hand/tool silhouette.
      ctx.fillStyle = "rgba(24,28,22,.92)";
      ctx.beginPath(); ctx.moveTo(w * .42, h); ctx.lineTo(w * .45, h * .83); ctx.lineTo(w * .56, h * .83); ctx.lineTo(w * .61, h); ctx.fill();
      ctx.fillStyle = "#bd956d"; ctx.fillRect(w * .47, h * .89, w * .07, h * .11);
      ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(10,17,12,.28)"; ctx.fillRect(w / 2 - 1, h / 2 - 1, 2, 2);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [getTarget]);

  const timeLabel = useMemo(() => {
    const hour = Math.floor(dayTime).toString().padStart(2, "0");
    const minute = Math.floor((dayTime % 1) * 60).toString().padStart(2, "0");
    return `${hour}:${minute}`;
  }, [dayTime]);

  const hold = (key: string, value: boolean) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    keysRef.current[key] = value;
  };

  return (
    <main className="survival-game">
      <canvas ref={canvasRef} className="first-person-canvas" aria-label="Visão em primeira pessoa do mundo de sobrevivência" />
      <header className="survival-top">
        <div className="survival-logo"><span>EV</span><div><b>EVOLUÇÃO</b><small>TEMPORADA 01 · O INÍCIO</small></div></div>
        <div className="survival-time"><span className="sun-dot"/> {timeLabel} <i/> PLANÍCIE SELVAGEM</div>
        <div className="survival-user">{playerName}</div>
      </header>

      <section className="survival-status">
        <div className="survival-stat"><span>SAÚDE</span><div><i style={{ width: survival.health + "%" }}/></div><b>{Math.round(survival.health)}%</b></div>
        <div className="survival-stat"><span>FOME</span><div><i className="hunger-fill" style={{ width: survival.hunger + "%" }}/></div><b>{Math.round(survival.hunger)}%</b></div>
        <div className="survival-stat"><span>SEDE</span><div><i className="thirst-fill" style={{ width: survival.thirst + "%" }}/></div><b>{Math.round(survival.thirst)}%</b></div>
        <div className="survival-stat"><span>ENERGIA</span><div><i className="energy-fill" style={{ width: stamina + "%" }}/></div><b>{stamina}%</b></div>
      </section>

      <div className="survival-objective"><small>PRIMEIRO OBJETIVO</small><b>Encontre materiais para fabricar ferramentas</b><span>Madeira · Pedra · Fibras</span></div>

      <div className="survival-actions">
        <button onClick={() => setShowInventory((v) => !v)}>MOCHILA <b>{inventory.wood + inventory.stone + inventory.fiber + inventory.berries + inventory.rope + inventory.kit}</b></button>
        <button onClick={() => craft("rope")}>FABRICAR CORDA</button>
        <button onClick={() => craft("kit")}>FABRICAR KIT DE COLETA</button>
      </div>

      {showInventory && <aside className="survival-inventory"><div className="inventory-title">INVENTÁRIO <button onClick={() => setShowInventory(false)}>×</button></div><div className="inventory-grid">{(Object.keys(LABELS) as Array<keyof Inventory>).map((key) => <div key={key}><span>{LABELS[key]}</span><b>{inventory[key]}</b></div>)}</div><div className="inventory-tools"><button onClick={eat}>COMER FRUTA</button><button onClick={drink}>BEBER ÁGUA</button></div></aside>}

      {nearby && <button className="survival-interact" onClick={interact}>COLETAR {LABELS[nearby.kind].toUpperCase()} <span>＋</span></button>}
      <div className="survival-message">{message}</div>

      <div className="mobile-controls">
        <div className="move-pad">
          <button onPointerDown={hold("w", true)} onPointerUp={hold("w", false)} onPointerLeave={hold("w", false)} aria-label="Andar para frente">▲</button>
          <div><button onPointerDown={hold("a", true)} onPointerUp={hold("a", false)} onPointerLeave={hold("a", false)} aria-label="Mover para esquerda">◀</button><button onPointerDown={hold("s", true)} onPointerUp={hold("s", false)} onPointerLeave={hold("s", false)} aria-label="Andar para trás">▼</button><button onPointerDown={hold("d", true)} onPointerUp={hold("d", false)} onPointerLeave={hold("d", false)} aria-label="Mover para direita">▶</button></div>
        </div>
        <div className="look-pad"><button onPointerDown={hold("arrowleft", true)} onPointerUp={hold("arrowleft", false)} onPointerLeave={hold("arrowleft", false)} aria-label="Olhar para esquerda">↶</button><button onPointerDown={hold("arrowright", true)} onPointerUp={hold("arrowright", false)} onPointerLeave={hold("arrowright", false)} aria-label="Olhar para direita">↷</button><button className="sprint-control" onPointerDown={hold("shift", true)} onPointerUp={hold("shift", false)} onPointerLeave={hold("shift", false)}>CORRER</button></div>
      </div>

      <footer className="survival-footer"><span><i/> MUNDO LOCAL · SALVAMENTO AUTOMÁTICO</span><span>{isRunning ? "CORRENDO" : saved ? "PROGRESSO RESTAURADO" : "TEMPORADA 01 · V0.1.0"}</span></footer>
    </main>
  );
}
