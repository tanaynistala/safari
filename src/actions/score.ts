import { z } from "astro/zod"
import { defineAction } from "astro:actions"
import { db, Seed, eq, Round } from "astro:db"

export const score = {
  getScoresBySeed: defineAction({
    input: z.object({
      seedId: z.string(),
    }),
    handler: async (input) =>
      db
        .select()
        .from(Seed)
        .where(eq(Seed.id, input.seedId))
        .leftJoin(Round, eq(Round.seedId, Seed.id)),
  }),
}
