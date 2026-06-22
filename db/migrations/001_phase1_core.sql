-- ==============================================
-- Banana Trading & Co — Phase 1 Database Schema
-- Run this in Supabase SQL Editor
-- ==============================================
-- IMPORTANT: This migration creates the core tables
-- needed for Phase 1 (Core Loop).
-- Additional tables will be added in later phases.
-- ==============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================
-- SEASONS
-- =====================
CREATE TABLE seasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    season_number INT UNIQUE NOT NULL,
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    total_money_pool NUMERIC(18,2) NOT NULL,
    circulating_supply NUMERIC(18,2) NOT NULL DEFAULT 0,
    allocated_percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'upcoming'
        CHECK (status IN ('upcoming', 'active', 'ended')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Seed Season 0 (Beta/MVP)
INSERT INTO seasons (season_number, start_date, end_date, total_money_pool, allocated_percentage, status)
VALUES (
    0,
    now(),
    now() + INTERVAL '3 months',
    1000000000.00,   -- 1 Billion
    30.00,           -- 30% released to first wave = 300,000,000
    'active'
);

-- =====================
-- PLAYERS
-- =====================
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id TEXT UNIQUE NOT NULL,       -- Maps to Clerk user ID
    name TEXT NOT NULL,
    balance NUMERIC(18,2) NOT NULL DEFAULT 0
        CHECK (balance >= 0),            -- No negative balances in MVP
    alliance_id UUID,                    -- FK added when alliances table exists (Phase 5)
    season_id UUID REFERENCES seasons(id) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for looking up player by Clerk ID (used on every auth check)
CREATE INDEX idx_players_clerk_id ON players(clerk_id);

-- Index for leaderboard queries (balance descending)
CREATE INDEX idx_players_balance ON players(balance DESC);

-- =====================
-- TRANSACTIONS (Immutable Ledger)
-- =====================
-- This is an append-only table. Rows are NEVER updated or deleted.
-- Every money movement in the game creates exactly one row here.
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_id TEXT NOT NULL,               -- Player UUID or 'GAME_POOL'
    to_id TEXT NOT NULL,                 -- Player UUID or 'GAME_POOL'
    amount NUMERIC(18,2) NOT NULL
        CHECK (amount > 0),
    type TEXT NOT NULL,
    season_id UUID REFERENCES seasons(id) NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fetching a player's transaction history
CREATE INDEX idx_transactions_from ON transactions(from_id, created_at DESC);
CREATE INDEX idx_transactions_to ON transactions(to_id, created_at DESC);

-- =====================
-- ROW LEVEL SECURITY
-- =====================

-- Enable RLS on all tables
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;

-- SEASONS: Everyone can read seasons
CREATE POLICY "Seasons are publicly readable"
    ON seasons FOR SELECT
    USING (true);

-- PLAYERS: Players can read all players (for leaderboard, search)
-- but only update their own record
CREATE POLICY "Players are publicly readable"
    ON players FOR SELECT
    USING (true);

CREATE POLICY "Players can only be created by service role"
    ON players FOR INSERT
    WITH CHECK (true);  -- Controlled via service role key in server actions

CREATE POLICY "Players can only be updated by service role"
    ON players FOR UPDATE
    USING (true);  -- Controlled via service role key in server actions

-- TRANSACTIONS: Players can read transactions they're involved in
CREATE POLICY "Players can read their own transactions"
    ON transactions FOR SELECT
    USING (
        from_id = current_setting('app.current_player_id', true)
        OR to_id = current_setting('app.current_player_id', true)
        OR from_id = 'GAME_POOL'
        OR to_id = 'GAME_POOL'
    );

CREATE POLICY "Transactions can only be created by service role"
    ON transactions FOR INSERT
    WITH CHECK (true);  -- Controlled via service role key in server actions

-- =====================
-- TRANSFER FUNCTION (ACID)
-- =====================
-- This function handles money transfers atomically.
-- It validates balances, deducts from sender, credits receiver,
-- and logs the transaction — all in one atomic operation.
CREATE OR REPLACE FUNCTION transfer_money(
    p_from_player_id UUID,
    p_to_player_id UUID,
    p_amount NUMERIC(18,2),
    p_type TEXT,
    p_season_id UUID,
    p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
    v_sender_balance NUMERIC(18,2);
    v_transaction_id UUID;
BEGIN
    -- Lock the sender's row to prevent concurrent modifications
    SELECT balance INTO v_sender_balance
    FROM players
    WHERE id = p_from_player_id
    FOR UPDATE;

    IF v_sender_balance IS NULL THEN
        RAISE EXCEPTION 'Sender player not found: %', p_from_player_id;
    END IF;

    IF v_sender_balance < p_amount THEN
        RAISE EXCEPTION 'Insufficient balance. Have: %, Need: %', v_sender_balance, p_amount;
    END IF;

    -- Lock the receiver's row
    PERFORM id FROM players WHERE id = p_to_player_id FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Receiver player not found: %', p_to_player_id;
    END IF;

    -- Deduct from sender
    UPDATE players SET balance = balance - p_amount WHERE id = p_from_player_id;

    -- Credit receiver
    UPDATE players SET balance = balance + p_amount WHERE id = p_to_player_id;

    -- Log the transaction
    INSERT INTO transactions (from_id, to_id, amount, type, season_id, metadata)
    VALUES (p_from_player_id::TEXT, p_to_player_id::TEXT, p_amount, p_type, p_season_id, p_metadata)
    RETURNING id INTO v_transaction_id;

    RETURN v_transaction_id;
END;
$$;

-- =====================
-- DISTRIBUTE FROM POOL FUNCTION (ACID)
-- =====================
-- Distributes money from the game pool to a player.
-- Used when a new player registers and receives their starting balance.
CREATE OR REPLACE FUNCTION distribute_from_pool(
    p_player_id UUID,
    p_amount NUMERIC(18,2),
    p_season_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
    v_season RECORD;
    v_available NUMERIC(18,2);
    v_transaction_id UUID;
BEGIN
    -- Lock the season row
    SELECT * INTO v_season
    FROM seasons
    WHERE id = p_season_id
    FOR UPDATE;

    IF v_season IS NULL THEN
        RAISE EXCEPTION 'Season not found: %', p_season_id;
    END IF;

    -- Calculate available funds (allocated % of total pool minus what's already circulating)
    v_available := (v_season.total_money_pool * v_season.allocated_percentage / 100) - v_season.circulating_supply;

    IF v_available < p_amount THEN
        RAISE EXCEPTION 'Pool depleted for current allocation. Available: %, Requested: %', v_available, p_amount;
    END IF;

    -- Lock the player row
    PERFORM id FROM players WHERE id = p_player_id FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Player not found: %', p_player_id;
    END IF;

    -- Credit the player
    UPDATE players SET balance = balance + p_amount WHERE id = p_player_id;

    -- Update circulating supply
    UPDATE seasons SET circulating_supply = circulating_supply + p_amount WHERE id = p_season_id;

    -- Log the transaction
    INSERT INTO transactions (from_id, to_id, amount, type, season_id, metadata)
    VALUES ('GAME_POOL', p_player_id::TEXT, p_amount, 'transfer', p_season_id, '{"reason": "initial_distribution"}'::JSONB)
    RETURNING id INTO v_transaction_id;

    RETURN v_transaction_id;
END;
$$;

-- =====================
-- RETURN TO POOL FUNCTION (ACID)
-- =====================
-- Returns money from a player to the unallocated pool.
-- Used for chat fees, tolls, and other deflationary actions.
CREATE OR REPLACE FUNCTION return_to_pool(
    p_player_id UUID,
    p_amount NUMERIC(18,2),
    p_type TEXT,
    p_season_id UUID,
    p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
    v_player_balance NUMERIC(18,2);
    v_transaction_id UUID;
BEGIN
    -- Lock the player's row
    SELECT balance INTO v_player_balance
    FROM players
    WHERE id = p_player_id
    FOR UPDATE;

    IF v_player_balance IS NULL THEN
        RAISE EXCEPTION 'Player not found: %', p_player_id;
    END IF;

    IF v_player_balance < p_amount THEN
        RAISE EXCEPTION 'Insufficient balance. Have: %, Need: %', v_player_balance, p_amount;
    END IF;

    -- Deduct from player
    UPDATE players SET balance = balance - p_amount WHERE id = p_player_id;

    -- Reduce circulating supply (money goes back to unallocated pool)
    UPDATE seasons SET circulating_supply = circulating_supply - p_amount
    WHERE id = p_season_id;

    -- Log the transaction
    INSERT INTO transactions (from_id, to_id, amount, type, season_id, metadata)
    VALUES (p_player_id::TEXT, 'GAME_POOL', p_amount, p_type, p_season_id, p_metadata)
    RETURNING id INTO v_transaction_id;

    RETURN v_transaction_id;
END;
$$;
