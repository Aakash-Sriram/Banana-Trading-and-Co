import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { getOrCreatePlayer, getTransactionHistory, getLeaderboard } from '@/app/actions/player';
import { DashboardClient } from './DashboardClient';

export const metadata = {
  title: 'Dashboard | Banana Trading & Co',
  description: 'Your trading empire headquarters.',
};

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const player = await getOrCreatePlayer();
  const transactions = await getTransactionHistory(15);
  const leaderboard = await getLeaderboard(10);

  return (
    <DashboardClient
      player={player}
      transactions={transactions}
      leaderboard={leaderboard}
    />
  );
}
