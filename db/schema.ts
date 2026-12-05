import {
  integer,
  sqliteTable,
  text,
  index,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const rooms = sqliteTable(
  "rooms",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    mood: text("mood").notNull().default("Stillness"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [index("rooms_user_idx").on(table.userId)],
);

export const savedArtworks = sqliteTable(
  "saved_artworks",
  {
    id: text("id").primaryKey(),
    roomId: text("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    // Met IDs are positive; private uploads receive a stable negative identifier.
    objectId: integer("object_id").notNull(),
    source: text("source").notNull().default("met"),
    fileId: text("file_id"),
    title: text("title").notNull(),
    artist: text("artist").notNull(),
    date: text("date").notNull(),
    image: text("image").notNull(),
    url: text("url").notNull(),
    medium: text("medium").notNull(),
    note: text("note").notNull().default(""),
    addedAt: text("added_at").notNull(),
  },
  (table) => [
    index("saved_artworks_room_idx").on(table.roomId),
    uniqueIndex("saved_artworks_room_object_idx").on(
      table.roomId,
      table.objectId,
    ),
  ],
);

export const customMoods = sqliteTable(
  "custom_moods",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    name: text("name").notNull(),
    nameKey: text("name_key").notNull(),
    baseMood: text("base_mood").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("custom_moods_user_name_idx").on(table.userId, table.nameKey),
  ],
);
