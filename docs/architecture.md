# Initial Technical Architecture

## Web client
React + TypeScript + Vite. The client handles navigation, presentation, forms, and interaction. It must not be trusted to calculate authoritative balances, production, ownership, or simulation outcomes.

## Backend
Supabase is the planned foundation for PostgreSQL, authentication, and server-side functions. Critical economic and world-state mutations must be validated server-side.

## Domain modules
- Identity and profiles
- World regions and parcels
- Resource deposits and extraction
- Companies and ownership
- Workforce and job applications
- Construction projects
- Inventory, production, and logistics
- Market listings and orders
- Wallets, accounts, currencies, and ledger
- Research and technology progression

## Persistence and time
Long-running activities should use persisted start/end timestamps and server-validated state transitions. Progress must not depend on a browser tab remaining open.

## Security
- Keep secrets in environment variables.
- Never expose service-role credentials in the browser.
- Apply database access policies.
- Validate ownership and permissions on the server.
- Record financial mutations in an auditable, append-only ledger.
