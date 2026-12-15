import { createCallerFactory, createTRPCRouter } from "./trpc";
import { devRouter } from "./routers/dev";
import { meRouter } from "./routers/me";
import { systemRouter } from "./routers/system";

export const appRouter = createTRPCRouter({
  system: systemRouter,
  me: meRouter,
  dev: devRouter,
});

export type AppRouter = typeof appRouter;

/** Calls procedures without HTTP, for tests. */
export const createCaller = createCallerFactory(appRouter);
