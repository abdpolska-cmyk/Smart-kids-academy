import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, paymentScreenshotsTable } from "@workspace/db";
import {
  CheckAdminQueryParams,
  CheckAdminResponse,
  ListPendingPaymentsQueryParams,
  ListPendingPaymentsResponse,
  ApprovePaymentBody,
  ApprovePaymentResponse,
  RejectPaymentBody,
  RejectPaymentResponse,
  ListAllUsersQueryParams,
  ListAllUsersResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();
const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID ?? "";

function isAdmin(telegramId: string): boolean {
  return ADMIN_ID !== "" && telegramId === ADMIN_ID;
}

function serializeUser(user: typeof usersTable.$inferSelect & { isAdmin?: boolean }) {
  return {
    ...user,
    expiryDate: user.expiryDate ? user.expiryDate.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    isAdmin: user.telegramId === ADMIN_ID,
  };
}

function serializeScreenshot(s: typeof paymentScreenshotsTable.$inferSelect) {
  return {
    ...s,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

/** GET /admin/check */
router.get("/admin/check", async (req, res): Promise<void> => {
  const params = CheckAdminQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const response = CheckAdminResponse.parse({ isAdmin: isAdmin(params.data.telegramId) });
  res.json(response);
});

/** GET /admin/payments — list pending screenshots */
router.get("/admin/payments", async (req, res): Promise<void> => {
  const params = ListPendingPaymentsQueryParams.safeParse(req.query);
  if (!params.success || !isAdmin(params.data.telegramId)) {
    res.status(403).json({ error: " መዳረሻ አልተፈቀደም" });
    return;
  }

  const screenshots = await db
    .select()
    .from(paymentScreenshotsTable)
    .where(eq(paymentScreenshotsTable.status, "pending"))
    .orderBy(paymentScreenshotsTable.createdAt);

  res.json(ListPendingPaymentsResponse.parse(screenshots.map(serializeScreenshot)));
});

/** POST /admin/payments/approve */
router.post("/admin/payments/approve", async (req, res): Promise<void> => {
  const parsed = ApprovePaymentBody.safeParse(req.body);
  if (!parsed.success || !isAdmin(parsed.data.adminTelegramId)) {
    res.status(403).json({ error: "መዳረሻ አልተፈቀደም" });
    return;
  }

  const { paymentId } = parsed.data;

  // Fetch the screenshot
  const [screenshot] = await db
    .select()
    .from(paymentScreenshotsTable)
    .where(eq(paymentScreenshotsTable.id, paymentId));

  if (!screenshot) {
    res.status(404).json({ error: "ክፍያ አልተገኘም" });
    return;
  }

  // Mark screenshot as approved
  await db
    .update(paymentScreenshotsTable)
    .set({ status: "approved" })
    .where(eq(paymentScreenshotsTable.id, paymentId));

  // Set user expiry to 30 days from now
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + 30);

  const [user] = await db
    .update(usersTable)
    .set({ subscriptionStatus: "paid", expiryDate })
    .where(eq(usersTable.telegramId, screenshot.telegramId))
    .returning();

  if (!user) {
    res.status(404).json({ error: "ተጠቃሚ አልተገኘም" });
    return;
  }

  res.json(ApprovePaymentResponse.parse(serializeUser(user)));
});

/** POST /admin/payments/reject */
router.post("/admin/payments/reject", async (req, res): Promise<void> => {
  const parsed = RejectPaymentBody.safeParse(req.body);
  if (!parsed.success || !isAdmin(parsed.data.adminTelegramId)) {
    res.status(403).json({ error: "መዳረሻ አልተፈቀደም" });
    return;
  }

  const { paymentId } = parsed.data;

  const [screenshot] = await db
    .update(paymentScreenshotsTable)
    .set({ status: "rejected" })
    .where(eq(paymentScreenshotsTable.id, paymentId))
    .returning();

  if (!screenshot) {
    res.status(404).json({ error: "ክፍያ አልተገኘም" });
    return;
  }

  res.json(RejectPaymentResponse.parse(serializeScreenshot(screenshot)));
});

/** GET /admin/users — list all users */
router.get("/admin/users", async (req, res): Promise<void> => {
  const params = ListAllUsersQueryParams.safeParse(req.query);
  if (!params.success || !isAdmin(params.data.telegramId)) {
    res.status(403).json({ error: "መዳረሻ አልተፈቀደም" });
    return;
  }

  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(ListAllUsersResponse.parse(users.map(serializeUser)));
});

export default router;
