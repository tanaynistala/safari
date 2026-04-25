import { column, defineDb, defineTable } from "astro:db"

const Player = defineTable({
  columns: {
    ggId: column.text({ primaryKey: true }),
    dcId: column.text({ unique: true }),

    name: column.text(),
    flag: column.text(),
  },
})

const Event = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),

    code: column.text({
      enum: [
        // Main
        "L1", // Solo League
        "L2", // Duo League
        "C1", // Solo Cup
        "C2", // Duo Cup

        // Other
        "RL", // Reddit League
      ],
    }),
    season: column.number(),
    division: column.number(),
  },

  indexes: [{ on: ["code", "season", "division"] }],
})

const Registration = defineTable({
  columns: {
    eventId: column.text({ references: () => Event.columns.id }),
    subdivision: column.number(),

    playerId: column.text({ references: () => Player.columns.ggId }),
  },

  indexes: [
    { on: ["eventId", "subdivision", "playerId"], unique: true },
    { on: ["eventId", "subdivision"] },
  ],
})

const Map = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    creatorId: column.text({ references: () => Player.columns.ggId }),

    name: column.text(),
    description: column.text(),
  },

  indexes: [{ on: ["creatorId"] }],
})

const Seed = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    mapId: column.text({ references: () => Map.columns.id }),

    time: column.number({ optional: true }),
    base: column.text({ enum: ["road", "terrain", "satellite"] }),
    mode: column.text({ enum: ["m", "nm", "nmpz"] }),

    eventId: column.text({ references: () => Event.columns.id }),
    index: column.number(),
  },

  indexes: [
    { on: ["eventId", "index"], unique: true },
    { on: ["eventId"] },
    { on: ["mapId"] },
  ],
})

const Round = defineTable({
  columns: {
    seedId: column.text({ references: () => Seed.columns.id }),
    playerId: column.text({ references: () => Player.columns.ggId }),
    index: column.number(),

    score: column.number(),
    distance: column.number(),
    time: column.number(),
  },

  indexes: [
    { on: ["seedId", "playerId", "index"], unique: true },

    // Player-wise scoring
    { on: ["seedId", "playerId"] },
    // Round-wise scoring
    { on: ["seedId", "index"] },
  ],
})

// https://astro.build/db/config
export default defineDb({
  tables: {
    Player,

    // Games
    Map,
    Seed,
    Round,

    // Events
    Event,
    Registration,
  },
})
