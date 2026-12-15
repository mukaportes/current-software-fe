import type { Activity } from "../domain/activity";
import type { ActivityRepository } from "../domain/activityRepository";
import { AppError } from "../domain/error";

export class ActivityService {
  constructor(private readonly activityRepository: ActivityRepository) {}

  async getActivityByAccountId(accountId: string): Promise<Activity> {
    const activity = await this.activityRepository.getActivityByAccountId(accountId);
    if (!activity) throw new AppError("Account not found", { code: "NOT_FOUND" });
    return activity;
  }
}
