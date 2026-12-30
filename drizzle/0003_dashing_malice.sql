CREATE TABLE `google_review_invitations` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`client_id` text NOT NULL,
	`period_key` text NOT NULL,
	`invited_at` integer NOT NULL,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `google_review_invitations_period_unique` ON `google_review_invitations` (`client_id`,`period_key`);--> statement-breakpoint
CREATE INDEX `google_review_invitations_location_idx` ON `google_review_invitations` (`location_id`,`period_key`);--> statement-breakpoint
ALTER TABLE `merchants` ADD `google_reviews_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `merchants` ADD `google_reviews_url` text;