ALTER TABLE `orders` ADD `reference` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `orders_reference` ON `orders` (`reference`);