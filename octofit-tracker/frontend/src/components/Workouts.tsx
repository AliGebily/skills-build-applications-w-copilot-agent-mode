import { getJson } from '../api/client.js';
import { useApiList } from '../api/useApiList.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { _id?: string; title: string; reason: string; focus?: string; minutes?: number; difficulty?: string };
const userEmail = 'mona@example.com';
const loadSuggestions = () => getJson<{ suggestions: Suggestion[] }>(
  `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
).then((response) => response.suggestions);

export default function Workouts() {
  const state = useApiList(loadSuggestions);
  return (
    <CapabilityCard title="Workout suggestions" description={`Recommendations for ${userEmail}.`} emptyMessage="No workout suggestions yet." state={state}>
      {(suggestions) => (
        <ul>
          {suggestions.map((suggestion, index) => (
            <li key={suggestion._id ?? index}>
              <strong>{suggestion.title}</strong>
              <div>{suggestion.reason}</div>
              {suggestion.focus && <div>Focus: {suggestion.focus}</div>}
              {suggestion.minutes !== undefined && <div>Duration: {suggestion.minutes} minutes</div>}
              {suggestion.difficulty && <div>Difficulty: {suggestion.difficulty}</div>}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
