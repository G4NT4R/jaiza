CREATE TABLE `automation_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`name` text NOT NULL,
	`trigger` text NOT NULL,
	`delay_days` integer DEFAULT 0 NOT NULL,
	`channel` text NOT NULL,
	`message` text NOT NULL,
	`monthly_cap` integer DEFAULT 2 NOT NULL,
	`quiet_start_minute` integer DEFAULT 1260 NOT NULL,
	`quiet_end_minute` integer DEFAULT 480 NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	`last_run_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `automation_rules_location_idx` ON `automation_rules` (`location_id`);--> statement-breakpoint
CREATE TABLE `automation_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`location_id` text NOT NULL,
	`rule_id` text NOT NULL,
	`client_id` text NOT NULL,
	`channel` text NOT NULL,
	`message` text NOT NULL,
	`period_key` text NOT NULL,
	`sent_at` integer NOT NULL,
	`opened_at` integer,
	`redeemed_at` integer,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`rule_id`) REFERENCES `automation_rules`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `automation_runs_dedupe` ON `automation_runs` (`rule_id`,`client_id`,`period_key`);--> statement-breakpoint
CREATE INDEX `automation_runs_location_idx` ON `automation_runs` (`location_id`,`sent_at`);--> statement-breakpoint
CREATE INDEX `automation_runs_client_idx` ON `automation_runs` (`client_id`,`sent_at`);--> statement-breakpoint
CREATE TABLE `client_notification_prefs` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`web` integer DEFAULT true NOT NULL,
	`email` integer DEFAULT true NOT NULL,
	`whatsapp` integer DEFAULT true NOT NULL,
	`unsubscribed_at` integer,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `client_notification_prefs_client_id_unique` ON `client_notification_prefs` (`client_id`);--> statement-breakpoint
ALTER TABLE `clients` ADD `first_name` text;