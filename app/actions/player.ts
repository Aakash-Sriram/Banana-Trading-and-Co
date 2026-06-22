'use server';

import { supabaseAdmin } from '@/lib/supabase/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

// ==============================================
// Player Actions (Server-Side Only)
// ==============================================
// All money operations use Supabase RPC functions
// that enforce ACID transactions at the database level.
// ==============================================

/**
 * Get the active season. Returns the currently active season.
 */
async function getActiveSeason() {
    const { data, error } = await supabaseAdmin
        .from('seasons')
        .select('*')
        .eq('status', 'active')
        .single();

    if (error || !data) {
        throw new Error('No active season found');
    }

    return data;
}

/**
 * Get or create a player record for the current Clerk user.
 * Called on first dashboard visit — creates the player and distributes
 * starting balance from the pool if they don't exist yet.
 */
export async function getOrCreatePlayer() {
    const { userId } = await auth();
    if (!userId) throw new Error('Not authenticated');

    // Check if player already exists
    const { data: existingPlayer } = await supabaseAdmin
        .from('players')
        .select('*')
        .eq('clerk_id', userId)
        .single();

    if (existingPlayer) {
        return existingPlayer;
    }

    // New player — create and distribute starting balance
    const user = await currentUser();
    const season = await getActiveSeason();

    // Calculate starting balance: pool allocation / expected players
    // For MVP: 300M (30% of 1B) / 100 expected players = 3M per player
    const startingBalance = 3000000.00;

    // Create the player record
    const { data: newPlayer, error: createError } = await supabaseAdmin
        .from('players')
        .insert({
            clerk_id: userId,
            name: user?.firstName || user?.username || 'Anonymous Trader',
            balance: 0, // Will be funded via distribute_from_pool
            season_id: season.id,
        })
        .select()
        .single();

    if (createError || !newPlayer) {
        throw new Error(`Failed to create player: ${createError?.message}`);
    }

    // Distribute starting balance from pool (ACID)
    const { error: distError } = await supabaseAdmin
        .rpc('distribute_from_pool', {
            p_player_id: newPlayer.id,
            p_amount: startingBalance,
            p_season_id: season.id,
        });

    if (distError) {
        // Rollback: delete the player if distribution fails
        await supabaseAdmin.from('players').delete().eq('id', newPlayer.id);
        throw new Error(`Failed to distribute starting balance: ${distError.message}`);
    }

    // Re-fetch player with updated balance
    const { data: fundedPlayer } = await supabaseAdmin
        .from('players')
        .select('*')
        .eq('id', newPlayer.id)
        .single();

    revalidatePath('/dashboard');
    return fundedPlayer;
}

/**
 * Get the current player's data.
 */
export async function getCurrentPlayer() {
    const { userId } = await auth();
    if (!userId) throw new Error('Not authenticated');

    const { data, error } = await supabaseAdmin
        .from('players')
        .select('*')
        .eq('clerk_id', userId)
        .single();

    if (error || !data) return null;
    return data;
}

/**
 * Transfer money from the current player to another player.
 * Uses the ACID transfer_money function in the database.
 */
export async function transferMoney(toPlayerId: string, amount: number) {
    const { userId } = await auth();
    if (!userId) throw new Error('Not authenticated');

    if (amount <= 0) throw new Error('Amount must be positive');

    // Get current player
    const { data: sender } = await supabaseAdmin
        .from('players')
        .select('id, balance')
        .eq('clerk_id', userId)
        .single();

    if (!sender) throw new Error('Player not found');
    if (sender.id === toPlayerId) throw new Error('Cannot transfer to yourself');

    const season = await getActiveSeason();

    // Execute ACID transfer
    const { data: transactionId, error } = await supabaseAdmin
        .rpc('transfer_money', {
            p_from_player_id: sender.id,
            p_to_player_id: toPlayerId,
            p_amount: amount,
            p_type: 'transfer',
            p_season_id: season.id,
            p_metadata: { reason: 'player_transfer' },
        });

    if (error) {
        throw new Error(`Transfer failed: ${error.message}`);
    }

    revalidatePath('/dashboard');
    return { success: true, transactionId };
}

/**
 * Get transaction history for the current player.
 * Returns most recent transactions first.
 */
export async function getTransactionHistory(limit: number = 20) {
    const { userId } = await auth();
    if (!userId) throw new Error('Not authenticated');

    const { data: player } = await supabaseAdmin
        .from('players')
        .select('id')
        .eq('clerk_id', userId)
        .single();

    if (!player) throw new Error('Player not found');

    // Fetch transactions where player is sender or receiver
    const { data, error } = await supabaseAdmin
        .from('transactions')
        .select('*')
        .or(`from_id.eq.${player.id},to_id.eq.${player.id}`)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) throw new Error(`Failed to fetch transactions: ${error.message}`);

    return data || [];
}

/**
 * Search players by name (for transfer recipient lookup).
 */
export async function searchPlayers(query: string) {
    const { userId } = await auth();
    if (!userId) throw new Error('Not authenticated');

    if (!query || query.length < 2) return [];

    const { data, error } = await supabaseAdmin
        .from('players')
        .select('id, name, balance')
        .ilike('name', `%${query}%`)
        .neq('clerk_id', userId)  // Exclude self
        .limit(10);

    if (error) throw new Error(`Search failed: ${error.message}`);

    return data || [];
}

/**
 * Get the leaderboard — top players by balance.
 */
export async function getLeaderboard(limit: number = 20) {
    const { data, error } = await supabaseAdmin
        .from('players')
        .select('id, name, balance, created_at')
        .order('balance', { ascending: false })
        .limit(limit);

    if (error) throw new Error(`Leaderboard failed: ${error.message}`);

    return data || [];
}
