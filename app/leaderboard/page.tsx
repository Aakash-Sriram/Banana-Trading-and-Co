import { getLeaderboard } from '@/app/actions/player';

export const metadata = {
  title: 'Leaderboard | Banana Trading & Co',
  description: 'Top traders ranked by wealth.',
};

function formatMoney(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}K`;
  }
  return `$${amount.toFixed(2)}`;
}

export default async function LeaderboardPage() {
  const leaderboard = await getLeaderboard(50);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="container-custom py-12">
        <h1 className="heading-lg text-[var(--foreground)] mb-2">
          Leaderboard
        </h1>
        <p className="text-[var(--muted)] mb-8">
          Season 0 — Top traders by balance
        </p>

        <div className="card overflow-hidden">
          <div className="grid grid-cols-[60px_1fr_1fr] gap-4 px-6 py-3 border-b border-[var(--border)] text-xs text-[var(--muted)] uppercase tracking-wider">
            <span>Rank</span>
            <span>Player</span>
            <span className="text-right">Balance</span>
          </div>

          {leaderboard.map((player, i) => {
            const rankEmoji = i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';

            return (
              <div
                key={player.id}
                className={`grid grid-cols-[60px_1fr_1fr] gap-4 px-6 py-4 border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors ${
                  i < 3 ? 'bg-[var(--surface)]' : ''
                }`}
              >
                <span className="text-sm text-[var(--muted-2)] font-mono flex items-center">
                  {rankEmoji || `#${i + 1}`}
                </span>
                <span className={`text-sm ${i < 3 ? 'text-[var(--foreground)] font-semibold' : 'text-[var(--foreground)]'}`}>
                  {player.name}
                </span>
                <span className="money text-sm text-right">
                  {formatMoney(player.balance)}
                </span>
              </div>
            );
          })}

          {leaderboard.length === 0 && (
            <div className="px-6 py-12 text-center text-[var(--muted-2)]">
              No players yet. Be the first to enter the market.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
