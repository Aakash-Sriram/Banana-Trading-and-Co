'use client';

import { useState, useTransition } from 'react';
import { UserButton } from '@clerk/nextjs';
import { transferMoney, searchPlayers } from '@/app/actions/player';
import Link from 'next/link';

// ============================================
// Types for props (matching Supabase row shapes)
// ============================================
type PlayerRow = {
  id: string;
  name: string;
  balance: number;
  created_at: string;
};

type TransactionRow = {
  id: string;
  from_id: string;
  to_id: string;
  amount: number;
  type: string;
  created_at: string;
  metadata: Record<string, unknown>;
};

type LeaderboardRow = {
  id: string;
  name: string;
  balance: number;
};

// ============================================
// Format currency
// ============================================
function formatMoney(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}K`;
  }
  return `$${amount.toFixed(2)}`;
}

function formatFullMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// ============================================
// Dashboard Client Component
// ============================================
export function DashboardClient({
  player,
  transactions,
  leaderboard,
}: {
  player: PlayerRow;
  transactions: TransactionRow[];
  leaderboard: LeaderboardRow[];
}) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(10,15,13,0.85)] backdrop-blur-xl">
        <div className="container-custom flex h-14 items-center justify-between">
          <Link href="/" className="text-gradient font-semibold text-lg">
            Banana Trading & Co
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[var(--muted)]">
              {player.name}
            </span>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: 'w-8 h-8',
                },
              }}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-custom py-8">
        {/* Welcome + Balance */}
        <div className="mb-8">
          <h1 className="heading-lg text-[var(--foreground)] mb-1">
            Welcome back, <span className="text-gradient">{player.name}</span>
          </h1>
          <p className="text-[var(--muted)] text-sm">Season 0 — Beta</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <BalanceCard balance={player.balance} />
          <StatsCard
            label="Transactions"
            value={transactions.length.toString()}
            icon="↔"
          />
          <StatsCard
            label="Leaderboard Rank"
            value={`#${leaderboard.findIndex(p => p.id === player.id) + 1 || '—'}`}
            icon="🏆"
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Transfer + Transactions */}
          <div className="lg:col-span-2 space-y-6">
            <TransferCard currentPlayerId={player.id} />
            <TransactionHistory
              transactions={transactions}
              currentPlayerId={player.id}
            />
          </div>

          {/* Right: Leaderboard */}
          <div>
            <LeaderboardCard
              leaderboard={leaderboard}
              currentPlayerId={player.id}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

// ============================================
// Balance Card
// ============================================
function BalanceCard({ balance }: { balance: number }) {
  return (
    <div className="card p-6 relative overflow-hidden">
      {/* Subtle glow effect */}
      <div
        className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-20"
        style={{
          background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
        }}
      />
      <p className="text-xs text-[var(--muted)] uppercase tracking-wider mb-1">
        Balance
      </p>
      <p className="money text-3xl font-bold tracking-tight">
        {formatFullMoney(balance)}
      </p>
      <p className="text-xs text-[var(--muted-2)] mt-2">
        {formatMoney(balance)} in circulation
      </p>
    </div>
  );
}

// ============================================
// Stats Card
// ============================================
function StatsCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-[var(--muted)] uppercase tracking-wider">
          {label}
        </p>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}

// ============================================
// Transfer Card
// ============================================
function TransferCard({ currentPlayerId }: { currentPlayerId: string }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LeaderboardRow[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<LeaderboardRow | null>(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isSearching, setIsSearching] = useState(false);

  async function handleSearch(query: string) {
    setSearchQuery(query);
    setSelectedPlayer(null);
    setError(null);
    setSuccess(null);

    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchPlayers(query);
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }

  function handleSelectPlayer(p: LeaderboardRow) {
    setSelectedPlayer(p);
    setSearchQuery(p.name);
    setSearchResults([]);
  }

  function handleTransfer() {
    if (!selectedPlayer) {
      setError('Select a recipient first');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Enter a valid amount');
      return;
    }

    setError(null);
    setSuccess(null);

    startTransition(async () => {
      try {
        await transferMoney(selectedPlayer.id, numAmount);
        setSuccess(`Sent ${formatMoney(numAmount)} to ${selectedPlayer.name}`);
        setAmount('');
        setSelectedPlayer(null);
        setSearchQuery('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Transfer failed');
      }
    });
  }

  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
        Send Money
      </h2>

      {/* Recipient Search */}
      <div className="mb-4 relative">
        <label className="block text-xs text-[var(--muted)] uppercase tracking-wider mb-1.5">
          Recipient
        </label>
        <input
          type="text"
          value={searchQuery}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search player by name..."
          className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-[var(--radius-md)] px-4 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-2)] focus:outline-none focus:border-[var(--primary)] transition-colors"
        />

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="absolute z-10 mt-1 w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-[var(--radius-md)] shadow-lg overflow-hidden">
            {searchResults.map(p => (
              <button
                key={p.id}
                onClick={() => handleSelectPlayer(p)}
                className="w-full px-4 py-2.5 text-left text-sm hover:bg-[var(--surface-3)] transition-colors flex justify-between items-center"
              >
                <span className="text-[var(--foreground)]">{p.name}</span>
                <span className="money text-xs">{formatMoney(p.balance)}</span>
              </button>
            ))}
          </div>
        )}

        {isSearching && (
          <p className="text-xs text-[var(--muted-2)] mt-1">Searching...</p>
        )}

        {selectedPlayer && (
          <p className="text-xs text-[var(--primary)] mt-1">
            ✓ Sending to {selectedPlayer.name}
          </p>
        )}
      </div>

      {/* Amount */}
      <div className="mb-4">
        <label className="block text-xs text-[var(--muted)] uppercase tracking-wider mb-1.5">
          Amount
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--gold)] font-mono text-sm">
            $
          </span>
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-[var(--radius-md)] pl-8 pr-4 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-2)] focus:outline-none focus:border-[var(--primary)] transition-colors font-mono"
          />
        </div>
      </div>

      {/* Error / Success */}
      {error && (
        <p className="text-sm text-[var(--danger)] mb-3">{error}</p>
      )}
      {success && (
        <p className="text-sm text-[var(--success)] mb-3">{success}</p>
      )}

      {/* Submit */}
      <button
        onClick={handleTransfer}
        disabled={isPending || !selectedPlayer || !amount}
        className="w-full btn-primary text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
      >
        {isPending ? 'Sending...' : 'Send Money'}
      </button>
    </div>
  );
}

// ============================================
// Transaction History
// ============================================
function TransactionHistory({
  transactions,
  currentPlayerId,
}: {
  transactions: TransactionRow[];
  currentPlayerId: string;
}) {
  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
        Transaction History
      </h2>

      {transactions.length === 0 ? (
        <p className="text-sm text-[var(--muted-2)] text-center py-8">
          No transactions yet. Send money to get started.
        </p>
      ) : (
        <div className="space-y-2">
          {transactions.map(tx => {
            const isIncoming = tx.to_id === currentPlayerId;
            const isFromPool = tx.from_id === 'GAME_POOL';

            return (
              <div
                key={tx.id}
                className="flex items-center justify-between py-3 px-3 rounded-[var(--radius-sm)] hover:bg-[var(--surface-2)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  {/* Direction indicator */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      isFromPool
                        ? 'bg-[var(--primary-muted)] text-[var(--primary)]'
                        : isIncoming
                          ? 'bg-[var(--primary-muted)] text-[var(--primary)]'
                          : 'bg-[rgba(239,68,68,0.15)] text-[var(--danger)]'
                    }`}
                  >
                    {isFromPool ? '🏦' : isIncoming ? '↓' : '↑'}
                  </div>
                  <div>
                    <p className="text-sm text-[var(--foreground)]">
                      {isFromPool
                        ? 'Starting Distribution'
                        : isIncoming
                          ? 'Received'
                          : 'Sent'}
                    </p>
                    <p className="text-xs text-[var(--muted-2)]">
                      {tx.type} · {timeAgo(tx.created_at)}
                    </p>
                  </div>
                </div>
                <span
                  className={`money text-sm font-semibold ${
                    isIncoming || isFromPool
                      ? 'text-[var(--primary)]'
                      : 'text-[var(--danger)]'
                  }`}
                >
                  {isIncoming || isFromPool ? '+' : '-'}
                  {formatMoney(tx.amount)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================
// Leaderboard Card
// ============================================
function LeaderboardCard({
  leaderboard,
  currentPlayerId,
}: {
  leaderboard: LeaderboardRow[];
  currentPlayerId: string;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Leaderboard
        </h2>
        <Link
          href="/leaderboard"
          className="text-xs text-[var(--primary)] hover:underline"
        >
          View all →
        </Link>
      </div>

      <div className="space-y-1">
        {leaderboard.map((p, i) => {
          const isYou = p.id === currentPlayerId;
          const rankEmoji = i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';

          return (
            <div
              key={p.id}
              className={`flex items-center justify-between py-2.5 px-3 rounded-[var(--radius-sm)] transition-colors ${
                isYou
                  ? 'bg-[var(--primary-muted)] border border-[var(--primary)] border-opacity-30'
                  : 'hover:bg-[var(--surface-2)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--muted-2)] w-6 text-center font-mono">
                  {rankEmoji || `${i + 1}`}
                </span>
                <span className={`text-sm ${isYou ? 'text-[var(--primary)] font-semibold' : 'text-[var(--foreground)]'}`}>
                  {p.name} {isYou && '(you)'}
                </span>
              </div>
              <span className="money text-xs">
                {formatMoney(p.balance)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
