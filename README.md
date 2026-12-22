# EVOLUÇÃO — Temporada 01

Jogo de sobrevivência, exploração e evolução de um mundo aberto terrestre.

## Protótipo atual
- Cliente web em React + TypeScript + Vite.
- Visão 2D em primeira pessoa com perspectiva pseudo-3D por raycasting.
- Controles para computador e celular.
- Coleta de madeira, pedra, fibras e frutas.
- Inventário e receitas com dependência de materiais.
- Indicadores iniciais de saúde, fome, sede e energia.
- Salvamento local no navegador.
- Supabase Auth preservado para perfis e preparação da persistência online.

## Executar
```bash
npm install
npm run dev
```

## Controles
- WASD: movimentar.
- Setas esquerda/direita: olhar.
- Shift: correr.
- E: coletar.
- I: abrir inventário.
- Em celulares, use os controles na tela.

## Estrutura
- `src/components/FirstPersonWorld2D.tsx`: renderizador e sistemas iniciais de sobrevivência.
- `src/lib/supabase.ts`: cliente Supabase existente.
- `src/App.tsx`: entrada do jogo e autenticação.
- `docs/game-design.md`: visão e marcos da temporada.
- `docs/architecture.md`: arquitetura técnica.

## Estado
Versão 0.1.0 é uma primeira fatia jogável. Mundo procedural amplo, fauna, clima completo, construção física, multiplayer e salvamento online autoritativo ainda serão desenvolvidos.
