import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { AppError } from "../domain/error";
import { readSession } from "../session";

export async function createTRPCContext(opts: { headers: Headers }) {
  return { headers: opts.headers, session: readSession(opts.headers) };
}

const t = initTRPC.context<typeof createTRPCContext>().create({
  transformer: superjson,
});

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;

/** Turns errors thrown by services into tRPC errors with the same code. */
const errorMiddleware = t.middleware(async ({ next }) => {
  const result = await next();
  if (!result.ok && result.error.cause instanceof AppError) {
    const { code, message } = result.error.cause;
    throw new TRPCError({ code, message, cause: result.error.cause });
  }
  return result;
});

export const publicProcedure = t.procedure.use(errorMiddleware);

/** Requires a signed-in customer. Adds `ctx.accountId`: the only account this caller may see. */
export const customerProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.session) throw new TRPCError({ code: "UNAUTHORIZED", message: "Not signed in" });
  return next({ ctx: { ...ctx, accountId: ctx.session.accountId } });
});
