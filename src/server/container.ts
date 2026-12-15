/** Wires repositories into services. Routers import services from here. */
import "server-only";
import { FixtureAccountRepository } from "./repository/accountRepository";
import { FixtureActivityRepository } from "./repository/activityRepository";
import { FixtureBillRepository } from "./repository/billRepository";
import { FixturePaymentRepository } from "./repository/paymentRepository";
import { AccountService } from "./service/account";
import { ActivityService } from "./service/activity";
import { BillService } from "./service/bill";
import { PaymentService } from "./service/payment";

export const accountService = new AccountService(new FixtureAccountRepository());
export const activityService = new ActivityService(new FixtureActivityRepository());
export const billService = new BillService(new FixtureBillRepository());
export const paymentService = new PaymentService(new FixturePaymentRepository());
