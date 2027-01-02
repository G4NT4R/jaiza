CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`merchant_id` text NOT NULL,
	`location_id` text,
	`actor_type` text NOT NULL,
	`actor_user_id` text,
	`actor_label` text NOT NULL,
	`actor_role` text NOT NULL,
	`action` text NOT NULL,
	`entity_type` text,
	`entity_id` text,
	`summary` text NOT NULL,
	`metadata` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`merchant_id`) REFERENCES `merchants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`location_id`) REFERENCES `locations`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`actor_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `audit_logs_merchant_created_idx` ON `audit_logs` (`merchant_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `audit_logs_location_created_idx` ON `audit_logs` (`location_id`,`created_at`);--> statement-breakpoint
ALTER TABLE `locations` ADD `slug` text;--> statement-breakpoint
UPDATE `locations`
SET `slug` = (
  SELECT `m`.`slug` FROM `merchants` `m` WHERE `m`.`id` = `locations`.`merchant_id`
)
WHERE `id` = (
  SELECT `l2`.`id` FROM `locations` `l2`
  WHERE `l2`.`merchant_id` = `locations`.`merchant_id`
  ORDER BY `l2`.`created_at` ASC, `l2`.`id` ASC
  LIMIT 1
);--> statement-breakpoint
UPDATE `locations`
SET `slug` = (
  SELECT `m`.`slug` || '-' || substr(`locations`.`id`, 1, 8)
  FROM `merchants` `m` WHERE `m`.`id` = `locations`.`merchant_id`
)
WHERE `slug` IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `locations_slug_unique` ON `locations` (`slug`);--> statement-breakpoint
ALTER TABLE `merchant_members` ADD `location_id` text REFERENCES locations(id) ON DELETE set null;--> statement-breakpoint
CREATE INDEX `merchant_members_location_idx` ON `merchant_members` (`location_id`);--> statement-breakpoint
ALTER TABLE `transactions` ADD `actor_user_id` text REFERENCES users(id);