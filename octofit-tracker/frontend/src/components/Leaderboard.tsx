import { getJson } from '../api/client.js';
import { useApiList } from '../api/useApiList.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
const loadLeaderboard = () => getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard').then((response) => response.leaderboard);

export default function Leaderboard() {
  const state = useApiList(loadLeaderboard);
  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals." emptyMessage="No leaderboard rankings yet." state={state}>
      {(leaderboard) => (
        <ol>
          {leaderboard.map((entry) => (
            <li key={entry.rank}>{entry.teamName}: {entry.totalPoints} points (rank {entry.rank})</li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
