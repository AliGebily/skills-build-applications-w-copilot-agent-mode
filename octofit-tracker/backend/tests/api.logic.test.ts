import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { Activity, Team, User, Workout } from '../src/models/index.js';

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 60_000);
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await Promise.all([Activity.deleteMany({}), Team.deleteMany({}), User.deleteMany({}), Workout.deleteMany({})]);
});

describe('Additional API behavior', () => {
  it('rejects malformed team inputs and defaults omitted members', async () => {
    for (const body of [
      { name: ' ', mascot: 'Mona' },
      { name: 'Octocats' },
      { name: 'Octocats', mascot: 'Mona', members: ['not-an-id'] },
      { name: 'Octocats', mascot: 'Mona', members: 'invalid' },
    ]) {
      expect((await request(app).post('/api/teams').send(body)).status).toBe(400);
    }
    expect(await Team.countDocuments()).toBe(0);
    const response = await request(app).post('/api/teams').send({ name: 'Octocats', mascot: 'Mona' });
    expect(response.status).toBe(201);
    expect(response.body.team.members).toEqual([]);
  });

  it('includes teams without activities with zero points', async () => {
    await Team.create({ name: 'Octocats', mascot: 'Mona' });
    const response = await request(app).get('/api/leaderboard');
    expect(response.status).toBe(200);
    expect(response.body.leaderboard).toEqual([{ teamName: 'Octocats', totalPoints: 0, rank: 1 }]);
  });

  it('uses the goal first, then recent activity, and omits unrelated workouts', async () => {
    const team = await Team.create({ name: 'Octocats', mascot: 'Mona' });
    const user = await User.create({ name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' });
    await Activity.create({ user: user._id, team: team._id, type: 'strength', minutes: 20, points: 20, occurredAt: new Date() });
    await Workout.create([
      { title: 'Strength Circuit', focus: 'strength', minutes: 30, difficulty: 'moderate' },
      { title: 'Intervals', focus: 'endurance', minutes: 30, difficulty: 'moderate' },
      { title: 'Stretch', focus: 'mobility', minutes: 15, difficulty: 'easy' },
    ]);

    const response = await request(app).get('/api/workouts/suggestions/mona%40example.com');
    expect(response.status).toBe(200);
    expect(response.body.suggestions.map((workout: { title: string }) => workout.title)).toEqual(['Intervals', 'Strength Circuit']);
    expect(response.body.suggestions[0].reason).toMatch(/endurance.*goal/i);
    expect(response.body.suggestions[1].reason).toMatch(/strength.*activity/i);
  });
});
