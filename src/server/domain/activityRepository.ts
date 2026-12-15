import type { Activity } from "./activity";

export interface ActivityRepository {
  /** Newest first. Null if the account doesn't exist. */
  getActivityByAccountId(accountId: string): Promise<Activity | null>;
}
