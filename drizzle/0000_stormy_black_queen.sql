CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`mood` text DEFAULT 'Stillness' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `rooms_user_idx` ON `rooms` (`user_id`);--> statement-breakpoint
CREATE TABLE `saved_artworks` (
	`id` text PRIMARY KEY NOT NULL,
	`room_id` text NOT NULL,
	`object_id` integer NOT NULL,
	`title` text NOT NULL,
	`artist` text NOT NULL,
	`date` text NOT NULL,
	`image` text NOT NULL,
	`url` text NOT NULL,
	`medium` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`added_at` text NOT NULL,
	FOREIGN KEY (`room_id`) REFERENCES `rooms`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `saved_artworks_room_idx` ON `saved_artworks` (`room_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `saved_artworks_room_object_idx` ON `saved_artworks` (`room_id`,`object_id`);