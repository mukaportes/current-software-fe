import { getMeta } from "../../repository/fixtureStore";
import { createTRPCRouter, publicProcedure } from "../trpc";

export const systemRouter = createTRPCRouter({
  /**
   * The dataset's notion of "now". Fixtures are generated relative to this
   * timestamp, so treat it as the current time instead of `new Date()`.
   */
  clock: publicProcedure.query(async () => ({ now: (await getMeta()).as_of })),
});
