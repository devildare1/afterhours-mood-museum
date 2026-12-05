CREATE TABLE `custom_moods` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`base_mood` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `custom_moods_user_name_idx` ON `custom_moods` (`user_id`,`name_key`);--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `source` text DEFAULT 'met' NOT NULL;--> statement-breakpoint
ALTER TABLE `saved_artworks` ADD `file_id` text;