import type {
    Player,
    Zone,
    GuardContract,
    Alliance,
    Transaction,
    Season,
} from './types';

// ============================================
// Game State
// Represents the current state of a running game season
// ============================================

export type GameState = {
    season: Season;
    players: Player[];
    zones: Zone[];
    alliances: Alliance[];
    guardContracts: GuardContract[];
    transactions: Transaction[];
    moneyInCirculation: number;
}