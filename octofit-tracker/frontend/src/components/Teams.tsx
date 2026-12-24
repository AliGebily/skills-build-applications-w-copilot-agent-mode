import { getJson } from '../api/client.js';
import { useApiList } from '../api/useApiList.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { _id?: string; name: string; mascot?: string; members: string[] };
const loadTeams = () => getJson<{ teams: Team[] }>('/api/teams').then((response) => response.teams);

export default function Teams() {
  const state = useApiList(loadTeams);
  return (
    <CapabilityCard title="Teams" description="Manage teams and members." emptyMessage="No teams yet." state={state}>
      {(teams) => (
        <ul>
          {teams.map((team, index) => (
            <li key={team._id ?? index}>
              <strong>{team.name}</strong>{team.mascot && <> - Mascot: {team.mascot}</>}
              <div>Members: {team.members.length ? team.members.join(', ') : 'None yet'}</div>
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
