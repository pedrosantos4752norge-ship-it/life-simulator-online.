# Life Simulator Online

A persistent online civilization, economy, industry, and society simulation built by its players.

## Project vision

The world begins in a primitive era. Players explore land, discover and extract natural resources, establish companies, develop production chains, build infrastructure, research technology, create financial institutions, and shape a dynamic economy.

The world is persistent: server-managed activities such as construction, production, contracts, and logistics continue while players are offline.

## Initial technical direction

- **Web client:** React + TypeScript + Vite
- **Styling:** responsive, mobile-first CSS design system
- **Backend and database:** Supabase (PostgreSQL, authentication, server-side functions)
- **Architecture:** modular domains for world, land, resources, companies, construction, economy, workforce, and technology

## Core principles

1. Player-created economy and businesses.
2. No free, unlimited money creation.
3. Supply, demand, scarcity, utility, and production costs influence prices.
4. Resource deposits can be finite.
5. Server-authoritative simulation and persistent world state.
6. Bots support essential world operations without replacing player participation.
7. Mobile and desktop compatibility.
8. Private source repository; grant access only to approved collaborators.

## Development

```bash
npm install
npm run dev
```

## Project structure

- `src/` — web client
- `docs/` — design and technical documentation
- `supabase/` — database migrations and server-side configuration
