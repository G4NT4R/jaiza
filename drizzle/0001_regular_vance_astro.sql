ALTER TABLE `clients` ADD `birthday_month` integer;--> statement-breakpoint
ALTER TABLE `clients` ADD `birthday_day` integer;--> statement-breakpoint
ALTER TABLE `clients` ADD `birthday_bonus_year` integer;--> statement-breakpoint
ALTER TABLE `programs` ADD `welcome_bonus` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `birthday_bonus` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `happy_hour_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `happy_hour_days` text DEFAULT '1,2,3,4,5' NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `happy_hour_start_minute` integer DEFAULT 1020 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `happy_hour_end_minute` integer DEFAULT 1140 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `tier_silver_at` integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `tier_gold_at` integer DEFAULT 10 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `tier_silver_bonus` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `programs` ADD `tier_gold_bonus` integer DEFAULT 2 NOT NULL;