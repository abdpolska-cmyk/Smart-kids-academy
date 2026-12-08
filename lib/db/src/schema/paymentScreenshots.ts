import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const paymentScreenshotsTable = pgTable("payment_screenshots", {
  id: serial("id").primaryKey(),
  telegramId: text("telegram_id").notNull(),
  userName: text("user_name").notNull(),
  screenshotData: text("screenshot_data").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPaymentScreenshotSchema = createInsertSchema(paymentScreenshotsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPaymentScreenshot = z.infer<typeof insertPaymentScreenshotSchema>;
export type PaymentScreenshot = typeof paymentScreenshotsTable.$inferSelect;
