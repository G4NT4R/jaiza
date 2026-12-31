CREATE TABLE `referrals` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`referrer_client_id` text NOT NULL,
	`referee_client_id` text NOT NULL,
	`referrer_bonus` integer NOT NULL,
	`referee_bonus` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`referrer_client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`referee_client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `referrals_referee_unique` ON `referrals` (`referee_client_id`);--> statement-breakpoint
CREATE INDEX `referrals_location_idx` ON `referrals` (`location_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `referrals_referrer_idx` ON `referrals` (`referrer_client_id`,`created_at`);--> statement-breakpoint
ALTER TABLE `programs` ADD `referral_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `referral_referrer_bonus` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `referral_referee_bonus` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `referral_cap` integer DEFAULT 0 NOT NULL;