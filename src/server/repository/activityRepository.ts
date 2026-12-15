import type { Activity } from "../domain/activity";
import type { ActivityRepository } from "../domain/activityRepository";
import { getFixture } from "./fixtureStore";

export class FixtureActivityRepository implements ActivityRepository {
  async getActivityByAccountId(accountId: string): Promise<Activity | null> {
    const fixture = await getFixture(accountId);
    if (!fixture) return null;
    return {
      notices: [...fixture.notices].sort((a, b) => b.issued_at.localeCompare(a.issued_at)),
      notes: [...fixture.notes].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    };
  }
}
