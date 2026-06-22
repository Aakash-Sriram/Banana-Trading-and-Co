// ============================================
// Banana Trading & Co — Domain Types
// Single source of truth for all game entities
// ============================================

// --- Core Entities ---

export type Player = {
    id: string;                          // Clerk user ID mapped to Supabase
    name: string;
    balance: number;
    ownedZoneIds: string[];
    allianceId: string | null;
    seasonId: string;
    createdAt: Date;
}

export type Zone = {
    id: string;
    name: string;                        // "Market", "Port", "Downtown"
    zoneType: string;                    // "industrial" | "commercial" | "residential" etc.
    ownerId: string | null;              // null = unowned, purchasable from game
    basePrice: number;                   // Fixed price (higher near centre)
    currentValue: number;                // May fluctuate based on activity
    tollPrice: number;                   // Set by owner. 0 = free passage.
    blockedPlayerIds: string[];          // Players denied passage
    position: { x: number; y: number };  // For visual rendering on map
    seasonId: string;
}

export type MapEdge = {
    id: string;
    fromZoneId: string;
    toZoneId: string;
    traversalCost: number;               // Base cost to traverse (separate from toll)
}

export type Vault = {
    id: string;
    ownerId: string;
    zoneId: string;                      // Must be in a zone the player owns
    balance: number;
    maxCapacity: number;
    tier: number;                        // Higher tier = more expensive, lower steal %
    pinHash: string;                     // Hashed PIN for vault cracking
    createdAt: Date;
}

export type GuardContract = {
    id: string;
    guardPlayerId: string;               // The player working as guard
    employerId: string;                  // Who hired them
    deployedZoneId: string;              // Where stationed (must be employer's zone)
    salary: number;                      // Negotiated pay
    shiftSchedule: string;               // Free-text negotiated schedule
    status: 'active' | 'terminated';
    startedAt: Date;
    terminatedAt: Date | null;
}

export type Alliance = {
    id: string;
    name: string;
    leaderId: string;
    memberIds: string[];
    treasuryBalance: number;
    rewardShareConfig: Record<string, number>;  // playerID → share %
    seasonId: string;
    createdAt: Date;
}

// --- Transactions & Events ---

export type TransactionType =
    | 'transfer'
    | 'toll'
    | 'chat_fee'
    | 'zone_purchase'
    | 'salary'
    | 'steal'
    | 'vault_deposit'
    | 'vault_withdraw'
    | 'hall_of_fame_purchase'
    | 'recon_purchase'
    | 'tool_purchase';

export type Transaction = {
    id: string;
    fromId: string | 'GAME_POOL';       // 'GAME_POOL' for system distributions
    toId: string | 'GAME_POOL';         // 'GAME_POOL' for chat fees, tolls returning
    amount: number;
    type: TransactionType;
    seasonId: string;
    createdAt: Date;
    metadata: Record<string, unknown>;   // Extra context per type
}

export type TheftEvent = {
    id: string;
    thiefId: string;                     // Stored but NOT revealed to owner
    vaultId: string;
    zoneId: string;
    amountStolen: number;
    clue: string;                        // Vague hint for owner
    seasonId: string;
    occurredAt: Date;
}

// --- Communication ---

export type Message = {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    cost: number;                        // Fee paid (goes to pool)
    seasonId: string;
    sentAt: Date;
}

// --- Map & Movement ---

export type TraversalLog = {
    id: string;
    playerId: string;                    // Who passed through
    zoneId: string;                      // Which zone
    direction: 'entered' | 'exited';
    timestamp: Date;
}

// --- Seasons & Legacy ---

export type Season = {
    id: string;
    seasonNumber: number;                // 0 = beta/MVP
    startDate: Date;
    endDate: Date;
    totalMoneyPool: number;              // 1B for season 0
    circulatingSupply: number;           // Money currently with players
    allocatedPercentage: number;         // % of pool released so far (starts at 30)
    status: 'upcoming' | 'active' | 'ended';
}

export type SeasonLeaderboard = {
    id: string;
    seasonId: string;
    rank: number;                        // 1-5
    playerId: string;
    netWorth: number;
    snapshotAt: Date;
}

export type HallOfFameEntry = {
    id: string;
    playerId: string;
    entryType: 'earned' | 'purchased';
    seasonId: string | null;             // null if purchased
    cost: number | null;                 // null if earned
    netWorthAtEntry: number;
    createdAt: Date;
}

// --- Alliances ---

export type AllianceKickVote = {
    id: string;
    allianceId: string;
    targetPlayerId: string;
    voterId: string;
    vote: 'kick' | 'keep';
    createdAt: Date;
}
