# Banana Trading & Co — Implementation Plan v2 (Locked Reference)

> **Created**: 2026-06-22  
> **Last Updated**: 2026-06-22  
> **Purpose**: Single source of truth. Every locked decision, domain model, schema, and architecture detail lives here.  
> **Previous version**: [implementationplanv1.md](file:///c:/Users/Aakash%20Sriram/Banana-Trading-and-Co/implementationplanv1.md)

---

## Status Legend

| Icon | Meaning |
|---|---|
| 🟢 | **LOCKED** — Decided, not changing |
| 🟡 | **IN PROGRESS** — Being built |
| 🔲 | **QUEUED** — Decided, waiting for its phase |
| ❌ | **CUT FROM MVP** — Deferred to future version |
| 🔴 | **OPEN** — Needs decision before building |

---

## Tech Stack 🟢

| Layer | Choice | Status |
|---|---|---|
| Framework | Next.js 16 (App Router) | 🟢 |
| Database | Supabase (PostgreSQL, ACID-strict) | 🟢 |
| Auth | Clerk (email only for MVP) | 🟢 |
| Real-time | Supabase Realtime (Postgres Changes + Broadcast) | 🟢 |
| Deployment | Vercel | 🟢 |
| UI | shadcn/ui + Tailwind v4 | 🟢 |
| State | Zustand (proposed) | 🟢 |

---

## Core Design Principles 🟢

> Derived from Foundation Mechanics + owner directives.

1. **ACID everything.** Every money movement is a database transaction. Treat it like a bank.
2. **No auto-detection.** The game doesn't solve crimes. Players do. Social deduction > algorithms.
3. **KISS.** Keep it stupid simple. If a feature doesn't serve MVP, it's cut.
4. **Every mechanic → at least one emotion** (Fear, Greed, Trust, Betrayal, Status, Suspicion, Hope).
5. **The economy creates human drama.** Not numerical growth.

---

## Architecture 🟢

```
┌─────────────────────────────────────────────────────┐
│                   CLIENT (Next.js)                  │
│                                                     │
│   ┌──────────────────┐  ┌────────────────────────┐  │
│   │    MAP VIEW       │  │    CHAT WINDOW         │  │
│   │  (Node Graph)     │  │  (Paid messages)       │  │
│   │  Click zone →     │  │  Negotiate, plan,      │  │
│   │  owner/value/     │  │  betray, accuse        │  │
│   │  buy/sell/toll    │  │                        │  │
│   └────────┬─────────┘  └───────────┬────────────┘  │
│            │                        │                │
│            └──────────┬─────────────┘                │
│                       │                              │
│              ┌────────▼────────┐                     │
│              │  Zustand Store  │◄── Supabase RT      │
│              └────────┬────────┘                     │
└───────────────────────┼──────────────────────────────┘
                        │ Server Actions
┌───────────────────────┼──────────────────────────────┐
│              VERCEL EDGE / SERVER                    │
│                       │                              │
│   ┌───────────────────▼───────────────────────┐      │
│   │           DOMAIN LAYER (Pure TS)          │      │
│   │                                           │      │
│   │  Economy Engine ─── Map Engine            │      │
│   │       │                  │                │      │
│   │  Contract Engine ─── Conflict Engine      │      │
│   └───────────────────┬───────────────────────┘      │
│                       │                              │
└───────────────────────┼──────────────────────────────┘
                        │ SQL (ACID Transactions)
┌───────────────────────┼──────────────────────────────┐
│                  SUPABASE                            │
│                       │                              │
│   PostgreSQL ─── Realtime ─── Storage                │
│   (RLS + Transactions)                               │
└──────────────────────────────────────────────────────┘
                        │
               ┌────────▼────────┐
               │      CLERK      │
               │  (Email Auth)   │
               └─────────────────┘
```

---

## Locked Game Mechanics

### Money System 🟢

| Aspect | Decision | Status |
|---|---|---|
| Season 0 total pool | **1,000,000,000 (1B)** | 🟢 |
| Distribution | A percentage of pool is shared among initial players. When that % is depleted, equivalent % of remainder opens. | 🟢 |
| Late joiners | 🔴 **OPEN** — TBD if penalized. Creates FOMO (good?) but could discourage growth. | 🔴 |
| Money from actions (chat fees, tolls, etc.) | Returns to the **unallocated pool** (outside circulation). Deflationary. | 🟢 |
| Money pool re-entry | From the unallocated pool, re-distributed when new distribution % opens or new players join. | 🟢 |
| Player-created currencies | ❌ **CUT FROM MVP** | ❌ |

---

### Map System 🟢

| Aspect | Decision | Status |
|---|---|---|
| Internal model | **Node graph** (adjacency list) | 🟢 |
| Visual rendering | **Node-graph map** (nodes as styled shapes, edges as connections) — NOT hex tiles | 🟢 |
| Zone creation | **Pre-defined by game** at season start. Number based on signed-up players. Fixed for MVP. | 🟢 |
| Zone purchasing | **Fixed price from the game.** Zones closer to centre cost more. | 🟢 |
| Zone expansion | Increases as more players sign up for the season (future, not MVP). MVP = fixed count. | 🟢 |
| Player-created zones | ❌ Not in MVP | ❌ |

---

### Zone Ownership 🟢

> **Why own a zone?** These are the confirmed incentives:

| Incentive | Description | Status |
|---|---|---|
| **Vault placement** | You can ONLY place a vault in a zone you own | 🟢 |
| **Guard stationing** | You can ONLY deploy guards in zones you own | 🟢 |
| **Information advantage** | You see WHO traverses your zone (names + timestamps). Other players don't get this. | 🟢 |
| **Toll collection** | Players traversing your zone pay a toll you set | 🟢 |
| **Chokepoint taxation** | If your zone is the only path between two areas, everyone must pay or find alternatives | 🟢 |
| **Passage blocking** | You can **block specific players** from passing through entirely | 🟢 |
| **Resource generation** | Passive income from the game itself | ❌ Cut |
| **Trade hub / shop** | Set up a shop in your zone | ❌ Cut |

---

### Chat System 🟢

| Aspect | Decision | Status |
|---|---|---|
| Message cost | **Flat fee per message** | 🟢 |
| Inflation adjustment | Fee changes with inflation over the season | 🟢 |
| Where cost goes | Back to **unallocated pool** (deflationary) | 🟢 |
| Distance-based pricing | ❌ Not MVP. Future: cost increases with zone distance between sender/receiver. | ❌ |
| Free alliance chat | 🔴 **OPEN** — Not yet decided | 🔴 |

---

### Guard System 🟢

| Aspect | Decision | Status |
|---|---|---|
| What is a guard? | A **role/contract** a player takes. Any player can be hired. NOT a subclass. | 🟢 |
| Employers per guard | **1 at a time** | 🟢 |
| Can guards own property? | **Yes**, but only during off-duty hours (based on negotiated shift schedule) | 🟢 |
| Shift system | **Flexible** — employer and guard negotiate hours freely in the contract | 🟢 |
| Guard mechanical effect | **Both**: increases vault cracking difficulty + can see traversal logs in their deployed zone | 🟢 |
| Auto-detection of theft | **NO.** Game says "Vault robbed." Guards must explain themselves socially. | 🟢 |
| Guard betrayal detection | **NO auto-detection.** If a guard lets a thief through, it's a social/political problem. Owner investigates, players accuse, alliances get involved. | 🟢 |

---

### Steal / Vault System 🟢

| Aspect | Decision | Status |
|---|---|---|
| Steal mechanic | **Option E — "Economic Stealth"** (Preparation + Execution) | 🟢 |
| Theft anonymity | **Semi-anonymous** — owner sees "Vault robbed. $X taken." + vague clue (e.g., "intruder came from a neighboring zone"). No name revealed. | 🟢 |
| Loot amount | **X% of vault contents.** X decreases with vault tier/cost but NEVER reaches 0 (solid base %). | 🟢 |
| Vault PIN | **Real mechanic** — attacker must crack it via skill-based mini-game | 🟢 |
| Post-theft resolution | **Social.** Owner investigates. Guards defend themselves. Players accuse. Alliances get involved. No algorithmic justice. | 🟢 |
| Cooldown after theft | 🔴 **OPEN** — Not yet decided | 🔴 |

**Option E Breakdown:**

```
PHASE 1 — PREPARATION (costs money):
  • Buy "Recon Intel" on target zone → reveals guard presence level + vault tier
    (costs money → goes to pool)
  • Buy "Cracking Tools" → reduces PIN cracking difficulty
    (costs money → goes to pool)
  • Hire a "Distraction" player → they negotiate/act independently
    (costs money → goes to that player)

PHASE 2 — EXECUTION (active skill gameplay):
  • Navigate graph to target zone
  • If zone has guards → vault cracking mini-game is HARDER
    (more digits, faster timer, narrower sweet spots)
  • If no guards / distracted → easier mini-game
  • Cracking tools from prep reduce difficulty further
  • Success → take X% of vault. Game announces "Vault robbed."
  • Failure → nothing taken. BUT — does the owner even know someone tried?
    🔴 OPEN — failed attempt detection policy
```

**Negotiation between stealer & guard:**
There is no dedicated negotiation UI. Players use the **paid chat** to negotiate. A guard can be bribed ("let me through and I'll pay you $X"), and if they agree, they simply... don't be online during the attempt. Or they intentionally lower their shift coverage. The game doesn't know. The betrayal is social.

---

### Season System 🟢

| Aspect | Decision | Status |
|---|---|---|
| Season length | **Quarterly** (3 months real-time) | 🟢 |
| Season 0 | Beta / MVP | 🟢 |
| Legacy carry-over | Top 5 net worth players per season are stored | 🟢 |
| Board retention | Last 5 season boards stored | 🟢 |
| Hall of Fame — earned | When 6th season arrives, highest of the 5 stored boards gets a free seat | 🟢 |
| Hall of Fame — purchased | Players can buy positions with in-game currency (permanent, not seasonal) | 🟢 |
| Season reset scope | 🔴 **OPEN** — What exactly resets? Balances? Properties? Alliances? Everything? | 🔴 |

---

### Alliance System 🔲

| Aspect | Decision | Status |
|---|---|---|
| Kick members | **Majority vote only** — leader cannot unilaterally kick | 🟢 |
| Leader unique power | **Sets reward share percentages** (exact formula TBD) | 🟢 |
| Max alliance size | 🔴 **OPEN** | 🔴 |
| Formal war declarations | 🔴 **OPEN** | 🔴 |
| Alliance shared treasury | 🔴 **OPEN** — mechanics not discussed yet | 🔴 |
| Reward share formula | 🔴 **OPEN** — leader sets %, but what rewards? Toll income? Vault income? | 🔴 |

---

### Property Income 🔲

| Aspect | Decision | Status |
|---|---|---|
| Tolls | **Yes** — zone owner sets toll price for traversal | 🟢 |
| Passage blocking | **Yes** — owner can deny specific players | 🟢 |
| Rent | 🔴 **OPEN** — concept liked, mechanics TBD | 🔴 |
| Taxes | 🔴 **OPEN** — concept liked, mechanics TBD | 🔴 |
| Passive income from game | ❌ **Cut** | ❌ |

---

## Domain Models (Locked) 🟢

### Player

```typescript
// Player is the core entity. Guard is a ROLE, not a subclass.
type Player = {
    id: string;                          // Clerk user ID
    name: string;
    balance: number;
    ownedZoneIds: string[];
    allianceId: string | null;
    transactionHistory: Transaction[];
    createdAt: Date;
    seasonId: string;
}
```

### Zone (replaces Property)

```typescript
type Zone = {
    id: string;
    name: string;                        // "Market", "Port", "Downtown"
    zoneType: string;                    // "industrial" | "commercial" | "residential" etc.
    ownerId: string | null;              // null = unowned, purchasable from game
    basePrice: number;                   // Fixed price (higher near centre)
    currentValue: number;                // May fluctuate based on activity
    tollPrice: number;                   // Set by owner. 0 = free passage.
    blockedPlayerIds: string[];          // Players denied passage
    position: { x: number; y: number }; // For visual rendering on map
    seasonId: string;
}
```

### Map Edge

```typescript
type MapEdge = {
    id: string;
    fromZoneId: string;
    toZoneId: string;
    traversalCost: number;              // Base cost to traverse (separate from toll)
}
```

### Vault

```typescript
type Vault = {
    id: string;
    ownerId: string;
    zoneId: string;                     // Must be in a zone the player owns
    balance: number;
    maxCapacity: number;
    tier: number;                       // Higher tier = more expensive, lower steal %
    pinHash: string;                    // Hashed PIN for vault cracking
    createdAt: Date;
}
```

### Guard Contract (replaces Guard class)

```typescript
type GuardContract = {
    id: string;
    guardPlayerId: string;              // The player working as guard
    employerId: string;                 // Who hired them
    deployedZoneId: string;             // Where stationed (must be employer's zone)
    salary: number;                     // Negotiated pay
    shiftSchedule: string;             // Free-text negotiated schedule (e.g., "Mon-Fri 6PM-12AM")
    status: 'active' | 'terminated';
    startedAt: Date;
    terminatedAt: Date | null;
}
```

### Alliance

```typescript
type Alliance = {
    id: string;
    name: string;
    leaderId: string;
    memberIds: string[];
    treasuryBalance: number;
    rewardShareConfig: Record<string, number>;  // playerID → share %
    createdAt: Date;
    seasonId: string;
}
```

### Transaction

```typescript
type Transaction = {
    id: string;
    fromId: string | 'GAME_POOL';      // 'GAME_POOL' for system distributions
    toId: string | 'GAME_POOL';        // 'GAME_POOL' for chat fees, tolls returning
    amount: number;
    type: 'transfer' | 'toll' | 'chat_fee' | 'zone_purchase'
        | 'salary' | 'steal' | 'vault_deposit' | 'vault_withdraw'
        | 'hall_of_fame_purchase' | 'recon_purchase' | 'tool_purchase';
    seasonId: string;
    createdAt: Date;
    metadata: Record<string, unknown>;  // Extra context per type
}
```

### Season

```typescript
type Season = {
    id: string;
    seasonNumber: number;               // 0 = beta/MVP
    startDate: Date;
    endDate: Date;
    totalMoneyPool: number;             // 1B for season 0
    circulatingSupply: number;          // Money currently with players
    allocatedPercentage: number;        // % of pool released so far
    status: 'upcoming' | 'active' | 'ended';
}
```

### Season Leaderboard

```typescript
type SeasonLeaderboard = {
    id: string;
    seasonId: string;
    rank: number;                       // 1-5
    playerId: string;
    netWorth: number;                   // Balance + zone values + vault contents
    snapshotAt: Date;
}
```

### Hall of Fame

```typescript
type HallOfFameEntry = {
    id: string;
    playerId: string;
    entryType: 'earned' | 'purchased';
    seasonId: string | null;            // null if purchased
    cost: number | null;                // null if earned
    netWorthAtEntry: number;
    createdAt: Date;
}
```

### Message

```typescript
type Message = {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    cost: number;                       // Fee paid (goes to pool)
    sentAt: Date;
    seasonId: string;
}
```

### Traversal Log

```typescript
// Zone owners + their guards see these for their zones
type TraversalLog = {
    id: string;
    playerId: string;                   // Who passed through
    zoneId: string;                     // Which zone
    direction: 'entered' | 'exited';
    timestamp: Date;
}
```

### Theft Event

```typescript
type TheftEvent = {
    id: string;
    thiefId: string;                    // Stored but NOT revealed to owner
    vaultId: string;
    zoneId: string;
    amountStolen: number;
    clue: string;                       // Vague hint for owner (e.g., "intruder from neighboring zone")
    occurredAt: Date;
    seasonId: string;
}
```

---

## Database Schema (PostgreSQL / Supabase) 🟢

```sql
-- All money operations use explicit transactions:
-- BEGIN; ... validation ... UPDATE ... COMMIT/ROLLBACK;

-- PLAYERS
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    balance NUMERIC(18,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
    alliance_id UUID REFERENCES alliances(id) ON DELETE SET NULL,
    season_id UUID REFERENCES seasons(id) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- SEASONS
CREATE TABLE seasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    season_number INT UNIQUE NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    total_money_pool NUMERIC(18,2) NOT NULL,
    circulating_supply NUMERIC(18,2) NOT NULL DEFAULT 0,
    allocated_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming','active','ended'))
);

-- ZONES (nodes in the graph)
CREATE TABLE zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    zone_type TEXT NOT NULL,
    owner_id UUID REFERENCES players(id) ON DELETE SET NULL,
    base_price NUMERIC(18,2) NOT NULL,
    current_value NUMERIC(18,2) NOT NULL,
    toll_price NUMERIC(18,2) NOT NULL DEFAULT 0,
    blocked_player_ids UUID[] DEFAULT '{}',
    position_x FLOAT NOT NULL,
    position_y FLOAT NOT NULL,
    season_id UUID REFERENCES seasons(id) NOT NULL
);

-- MAP EDGES (graph connections)
CREATE TABLE map_edges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_zone_id UUID REFERENCES zones(id) ON DELETE CASCADE NOT NULL,
    to_zone_id UUID REFERENCES zones(id) ON DELETE CASCADE NOT NULL,
    traversal_cost NUMERIC(18,2) NOT NULL DEFAULT 0,
    UNIQUE(from_zone_id, to_zone_id)
);

-- VAULTS (only in owned zones)
CREATE TABLE vaults (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES players(id) NOT NULL,
    zone_id UUID REFERENCES zones(id) NOT NULL,
    balance NUMERIC(18,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
    max_capacity NUMERIC(18,2) NOT NULL,
    tier INT NOT NULL DEFAULT 1,
    pin_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- GUARD CONTRACTS
CREATE TABLE guard_contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guard_player_id UUID REFERENCES players(id) NOT NULL,
    employer_id UUID REFERENCES players(id) NOT NULL,
    deployed_zone_id UUID REFERENCES zones(id) NOT NULL,
    salary NUMERIC(18,2) NOT NULL,
    shift_schedule TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','terminated')),
    started_at TIMESTAMPTZ DEFAULT now(),
    terminated_at TIMESTAMPTZ
);

-- ALLIANCES
CREATE TABLE alliances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    leader_id UUID REFERENCES players(id) NOT NULL,
    treasury_balance NUMERIC(18,2) NOT NULL DEFAULT 0,
    reward_share_config JSONB DEFAULT '{}',
    season_id UUID REFERENCES seasons(id) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ALLIANCE MEMBERS
CREATE TABLE alliance_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alliance_id UUID REFERENCES alliances(id) ON DELETE CASCADE NOT NULL,
    player_id UUID REFERENCES players(id) NOT NULL,
    joined_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(alliance_id, player_id)
);

-- ALLIANCE KICK VOTES
CREATE TABLE alliance_kick_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alliance_id UUID REFERENCES alliances(id) ON DELETE CASCADE NOT NULL,
    target_player_id UUID REFERENCES players(id) NOT NULL,
    voter_id UUID REFERENCES players(id) NOT NULL,
    vote TEXT NOT NULL CHECK (vote IN ('kick','keep')),
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(alliance_id, target_player_id, voter_id)
);

-- TRANSACTIONS (immutable ledger)
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_id TEXT NOT NULL,              -- player UUID or 'GAME_POOL'
    to_id TEXT NOT NULL,                -- player UUID or 'GAME_POOL'
    amount NUMERIC(18,2) NOT NULL CHECK (amount > 0),
    type TEXT NOT NULL,
    season_id UUID REFERENCES seasons(id) NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- MESSAGES (paid chat)
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES players(id) NOT NULL,
    receiver_id UUID REFERENCES players(id) NOT NULL,
    content TEXT NOT NULL,
    cost NUMERIC(18,2) NOT NULL,
    season_id UUID REFERENCES seasons(id) NOT NULL,
    sent_at TIMESTAMPTZ DEFAULT now()
);

-- TRAVERSAL LOGS (visible to zone owner + their guards)
CREATE TABLE traversal_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID REFERENCES players(id) NOT NULL,
    zone_id UUID REFERENCES zones(id) NOT NULL,
    direction TEXT NOT NULL CHECK (direction IN ('entered','exited')),
    timestamp TIMESTAMPTZ DEFAULT now()
);

-- THEFT EVENTS (thief identity stored but NOT exposed via RLS)
CREATE TABLE theft_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thief_id UUID REFERENCES players(id) NOT NULL,      -- HIDDEN from owner via RLS
    vault_id UUID REFERENCES vaults(id) NOT NULL,
    zone_id UUID REFERENCES zones(id) NOT NULL,
    amount_stolen NUMERIC(18,2) NOT NULL,
    clue TEXT NOT NULL,
    season_id UUID REFERENCES seasons(id) NOT NULL,
    occurred_at TIMESTAMPTZ DEFAULT now()
);

-- SEASON LEADERBOARDS (snapshot at season end)
CREATE TABLE season_leaderboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    season_id UUID REFERENCES seasons(id) NOT NULL,
    rank INT NOT NULL CHECK (rank BETWEEN 1 AND 5),
    player_id UUID REFERENCES players(id) NOT NULL,
    net_worth NUMERIC(18,2) NOT NULL,
    snapshot_at TIMESTAMPTZ DEFAULT now()
);

-- HALL OF FAME (permanent)
CREATE TABLE hall_of_fame (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID REFERENCES players(id) NOT NULL,
    entry_type TEXT NOT NULL CHECK (entry_type IN ('earned','purchased')),
    season_id UUID REFERENCES seasons(id),              -- null if purchased
    cost NUMERIC(18,2),                                  -- null if earned
    net_worth_at_entry NUMERIC(18,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- CRITICAL: Row Level Security policies will be added to:
-- theft_events → HIDE thief_id from everyone except system
-- traversal_logs → SHOW only to zone owner + active guard in that zone
-- messages → SHOW only to sender and receiver
-- vaults → SHOW balance only to owner
```

---

## Build Phases (MVP Scope)

| # | Phase | Key Deliverables | Status | Blocked By |
|---|---|---|---|---|
| **1** | **Core Loop** | Supabase setup, Clerk auth, player registration, wallet (balance), money transfer P2P, transaction ledger | 🔲 Queued | — |
| **2** | **The Map** | Zone table seeded, map edge graph, node-graph renderer (frontend), click-to-inspect, zone purchasing (fixed price, centre = expensive) | 🔲 Queued | — |
| **3** | **Zone Ownership** | Toll system, passage blocking, traversal logging, information advantage (owner sees who passes through) | 🔲 Queued | Phase 2 |
| **4** | **Chat & Social** | Paid messaging (flat fee → pool), split-screen UI (map + chat), real-time message delivery | 🔲 Queued | Phase 2 |
| **5** | **Alliances** | Create/join/leave, majority-vote kick, shared treasury, leader reward share config | 🔲 Queued | Phase 1 |
| **6** | **Vaults** | Vault creation (in owned zones), deposit/withdraw, vault tiers, capacity limits | 🔲 Queued | Phase 3 |
| **7** | **Guard System** | Guard contracts, hiring/firing, salary auto-payment, shift schedules, deployed zone assignment, vault difficulty scaling, guard traversal log access | 🔲 Queued | Phase 6 |
| **8** | **Steal Mechanic** | Option E (prep phase: recon + tools + distraction), vault cracking mini-game, semi-anonymous theft events, clue system | 🔲 Queued | Phase 7 |
| **9** | **Seasons & Legacy** | Season lifecycle, quarterly leaderboard snapshot (top 5), Hall of Fame (earned + purchased), season board retention (5 seasons) | 🔲 Queued | Phase 1 |
| **10** | **Real-time Polish** | Supabase subscriptions on all critical tables, live notifications ("Vault robbed!"), live map updates, responsive layout | 🔲 Queued | Phases 1-9 |

### Cut from MVP

| Feature | Reason |
|---|---|
| Player-created currencies | Too complex for v1. Revisit v2. |
| Distance-based chat pricing | Nice-to-have. MVP uses flat fee. |
| Player-created zones | MVP = fixed map. |
| Resource generation (passive income) | Cut in favor of tolls as primary income. |
| Trade hub / shop in zones | Deferred. |
| Insurance systems | Deferred. |
| Debt / bankruptcy mechanics | Deferred (players can hit $0 but no negative balance in MVP). |

---

## Open Items (Must Decide Before Relevant Phase)

| ID | Question | Relevant Phase | Status |
|---|---|---|---|
| **O1** | Late season joiners — penalized or not? | Phase 1 | 🔴 OPEN |
| **O2** | Free alliance chat or paid? | Phase 4 | 🔴 OPEN |
| **O3** | Theft cooldown — can same vault be hit immediately again? | Phase 8 | 🔴 OPEN |
| **O4** | Failed theft attempt — does owner get notified of an attempt? | Phase 8 | 🔴 OPEN |
| **O5** | Season reset scope — what resets, what carries? | Phase 9 | 🔴 OPEN |
| **O6** | Max alliance size | Phase 5 | 🔴 OPEN |
| **O7** | Alliance war declarations (formal mechanic?) | Phase 5 | 🔴 OPEN |
| **O8** | Alliance shared treasury mechanics | Phase 5 | 🔴 OPEN |
| **O9** | Rent/tax on zones (liked but mechanics TBD) | Future | 🔴 OPEN |
| **O10** | Alliance reward share — what rewards are shared? Toll income? Vault proceeds? | Phase 5 | 🔴 OPEN |
| **O11** | Exact flat fee per chat message (what number?) | Phase 4 | 🔴 OPEN |
| **O12** | Exact vault tier steal percentages (base % and scaling) | Phase 8 | 🔴 OPEN |
| **O13** | How many zones for MVP? (fixed count) | Phase 2 | 🔴 OPEN |
| **O14** | Starting distribution % — **30% of 1B = 300,000,000** released to first wave. When depleted, next equivalent % opens. | Phase 1 | 🟢 LOCKED |
| **O15** | Hall of Fame purchase price | Phase 9 | 🔴 OPEN |

---

## Guard Refactor Checklist

> Current `Guard extends Player` in [roles.ts](file:///c:/Users/Aakash%20Sriram/Banana-Trading-and-Co/app/_domain/Roles/roles.ts) must be replaced.

- [ ] Delete `Guard` class from `roles.ts`
- [ ] Create `GuardContract` type (as defined above)
- [ ] Update `Game` abstract class to remove `guards: Guard[]`
- [ ] Add `guardContracts` to game state
- [ ] Update `Player` class — remove guard-specific logic, player is just a player
- [ ] Rename `Property` → `Zone` across all files

---

*This document is the single source of truth for all architectural decisions. Update it as decisions are made. Never contradict it without explicit owner approval.*
