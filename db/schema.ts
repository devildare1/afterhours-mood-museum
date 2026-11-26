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
    objectId: integer("object_id").notNull(),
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
