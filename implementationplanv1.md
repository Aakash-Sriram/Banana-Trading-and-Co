# Banana Trading & Co — Implementation Plan v1 (Archived)

> **Created**: 2026-06-22  
> **Status**: ✅ Answered — Superseded by v2

---

## Current Project State Audit

| Layer | What Exists | Status |
|---|---|---|
| **Domain Models** | `Player`, `Alliance`, `Property`, `Guard`, `Game` — all abstract classes | ⚠️ Skeletons only, no concrete implementations |
| **Game Types** | `Transaction`, `Vault`, `Coordinate`, `PlayerEvents`, `Result` | ✅ Defined |
| **UI** | Navbar + empty Hero, empty Leaderboard/Search pages | ⚠️ Shells only |
| **Design System** | Rich CSS variables, card/button/typography utilities | ✅ Solid foundation |
| **Database** | Empty `db.ts` file | ❌ Nothing |
| **Auth** | None | ❌ Nothing |
| **API Routes** | None | ❌ Nothing |
| **Game Logic** | None beyond abstract method signatures | ❌ Nothing |

---

## Architecture Diagram

```
Client Layer (Next.js App Router)
  ├── Pages & Components
  └── Client State (React Context / Zustand)
        │
API Layer (Next.js Server Actions / Route Handlers)
  ├── Game Actions (buy, sell, steal, pay)
  └── Game Queries (balance, properties, leaderboard)
        │
Domain Layer (Pure TypeScript)
  ├── Game Engine
  ├── Economy Engine
  └── Event System
        │
Infrastructure Layer
  ├── Database
  ├── Real-time (WebSockets / SSE)
  └── Authentication
```

---

## Build Phases (with Status)

| Phase | Description | Status |
|---|---|---|
| **Phase 1** | Core Loop (Player exists, has money, can see it) | 🔲 Not Started |
| **Phase 2** | Economy Foundation (Season, properties, transactions, leaderboard) | 🔲 Not Started |
| **Phase 3** | Social Layer (Alliances, shared treasury, search) | 🔲 Not Started |
| **Phase 4** | Conflict & Drama (Steal, guards, vaults, intelligence) | 🔲 Not Started |
| **Phase 5** | Advanced Economy (Player currencies, insurance, debt, legacy) | 🔲 Not Started |
| **Phase 6** | Real-time & Polish (WebSockets, notifications, map, season ceremonies) | 🔲 Not Started |

---

## Questions & Answers Log

### Q1. What is the game's interaction model?
> **Answer**: ✅ **Real-time**  
> Players act whenever they want, things happen immediately.  
> **Status**: CLEAR — This locks us into Supabase Realtime + WebSocket architecture.

---

### Q2. How many concurrent players are you designing for?
> **Answer**: ✅ **100 players for MVP**  
> **Status**: CLEAR — Supabase free/pro tier can handle this. No need for horizontal scaling yet.

---

### Q3. What database do you want to use?
> **Answer**: ✅ **Supabase**  
> **Additional directive**: Treat all financial operations with ACID compliance, like a bank.  
> **Status**: CLEAR — Will use Supabase PostgreSQL with `BEGIN/COMMIT/ROLLBACK` transactions, row-level locking for balance updates, and serializable isolation where needed.

---

### Q4. How does authentication work?
> **Answer**: ✅ **Clerk email auth (for now)**  
> **Status**: CLEAR — Clerk + Next.js middleware. Expandable to social login later.

---

### Q5. The spatial/territory system — how deep does it go?
> **Answer**: ✅ **Hybrid hex map + node graph**  
> Players see a hex map visually, but internally it's a graph of connected zones.  
> Each zone is a node. Players own nodes. To move money, guards, goods, or attack vaults, you traverse connections.  
> Example:  
> ```
> [Industrial Zone]
>         |
> [Market]---[Port]
>         |
>    [Downtown]
> ```
> **Status**: CLEAR — Data model = nodes table + edges table (adjacency list). Frontend = hex-rendered map with clickable zones.

---

### Q6. What does "stealing" actually look like mechanistically?
> **Answer**: ⚠️ **Timing-based with skill factor (active gameplay)**  
> Owner wants to discuss specific possibilities before committing to a design.  
> **Status**: NEEDS DISCUSSION — Brainstorming session required.

---

### Q7. Seasons — how long does a season last?
> **Answer**: ✅ **Quarterly**  
> - Legacy carries over  
> - Top 5 highest net worth players per season are stored  
> - Last 5 season boards are retained  
> - When the 6th season arrives, the highest of those 5 boards earns a **free seat** in the Hall of Fame  
> - Hall of Fame is **permanent** (not seasonal)  
> - Players can also **buy** Hall of Fame positions with in-game currency  
> **Status**: CLEAR — Requires: `seasons` table, `season_leaderboards` table, `hall_of_fame` table with `entry_type` (earned vs purchased).

---

### Q8. Player-created currencies — how do you envision this technically?
> **Answer**: ✅ **Works like Bitcoin**  
> - Costs money to set up (create a currency)  
> - Value determined by market supply/demand  
> **Status**: CLEAR — Requires: `currencies` table, `order_book` table (buy/sell orders), supply tracking, exchange rate calculation from order fills.

---

### Q9. Are guards players or NPCs?
> **Answer**: ✅ **Guards are players hired by other players**  
> Current `Guard extends Player` implementation **conflicts** with this — Guard should be a **role/contract**, not a subclass.  
> **Status**: CLEAR — Will refactor. Guard becomes a `guard_contract` (employer, employee, property, salary, terms) rather than a class hierarchy.

---

### Q10. Vault PIN — real mechanic or symbolic?
> **Answer**: ✅ **Real — attackers need to crack/steal it**  
> Ties into Q6 (skill-based active gameplay).  
> **Status**: CLEAR (mechanic confirmed), but implementation details depend on Q6 resolution.

---

### Q11. Is there a map or spatial visualization?
> **Answer**: ✅ **Yes — split-screen game window**  
> - **Left side**: Interactive map. Click a region → see owner, value, buy/sell options.  
> - **Right side**: Chat window. Players communicate, negotiate, plan, betray.  
> - **Each message costs money** — spent money returns to the game's money pool.  
> **Status**: CLEAR — Major UI architecture decision. Split-pane layout, map renderer, real-time chat with payment integration.

---

### Q12. Deployment target?
> **Answer**: ✅ **Vercel**  
> **Status**: CLEAR — Next.js on Vercel, Supabase for DB + realtime, Clerk for auth. All play nicely together.

---

## Summary

- **11 of 12 questions answered clearly**
- **1 question (Q6 — steal mechanic) requires brainstorming discussion**
- **1 domain model conflict identified** (Guard class hierarchy — will refactor)
- Ready to proceed to Implementation Plan v2 once Q6 is resolved
