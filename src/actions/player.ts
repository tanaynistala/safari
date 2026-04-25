import { z } from "astro/zod"
import { defineAction } from "astro:actions"
import { and, db, eq, Event, Player, Registration } from "astro:db"

type Event = typeof Event.$inferSelect
type Player = typeof Player.$inferSelect
type Registration = typeof Registration.$inferSelect

export const player = {
  getPlayerByGGId: defineAction({
    input: z.object({ ggId: z.string() }),
    handler: async (input) =>
      db.select().from(Player).where(eq(Player.ggId, input.ggId)),
  }),
  getPlayerByDCId: defineAction({
    input: z.object({ dcId: z.string() }),
    handler: async (input) =>
      db.select().from(Player).where(eq(Player.dcId, input.dcId)),
  }),
  getPlayerByName: defineAction({
    input: z.object({ name: z.string() }),
    handler: async (input) =>
      db.select().from(Player).where(eq(Player.name, input.name)),
  }),

  getPlayersByEvent: defineAction({
    input: z.object({
      code: z.enum(["L1", "L2", "C1", "C2", "RL"]),
      season: z.number(),
      division: z.number(),
      subdivision: z.number().optional(),
    }),
    handler: async (input) =>
      db
        .select({ event: Event, player: Player })
        .from(Event)
        .where(
          and(
            eq(Event.code, input.code),
            eq(Event.season, input.season),
            eq(Event.division, input.division)
          )
        )
        .leftJoin(
          Registration,
          and(
            eq(Registration.eventId, Event.id),
            input.subdivision
              ? eq(Registration.subdivision, input.subdivision)
              : undefined
          )
        )
        .leftJoin(Player, eq(Registration.playerId, Player.ggId))
        .then((result) =>
          result.reduce<Record<string, { event: Event; players: Player[] }>>(
            (acc, row) => {
              const event = row.event
              const player = row.player

              if (!acc[event.id]) {
                acc[event.id] = { event, players: [] }
              }

              if (player) {
                acc[event.id].players.push(player)
              }
              return acc
            },
            {}
          )
        ),
  }),
}
