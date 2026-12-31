ALTER TABLE `referrals` ADD `status` text DEFAULT 'validated' NOT NULL;--> statement-breakpoint
ALTER TABLE `referrals` ADD `validated_at` integer;--> statement-breakpoint
UPDATE `referrals` SET `validated_at` = `created_at` WHERE `status` = 'validated';
