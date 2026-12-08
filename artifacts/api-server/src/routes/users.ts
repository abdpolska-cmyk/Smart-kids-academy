import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { RegisterUserBody, RegisterUserResponse, GetUserParams, GetUserResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID ?? "";
const TRIAL_DURATION_MS = 72 * 60 * 60 * 1000;

type UserRecord = typeof usersTable.$inferSelect;

function trialExpiryFor(user: UserRecord): Date | null {
  return user.registrationDate
    ? new Date(user.registrationDate.getTime() + TRIAL_DURATION_MS)
    : null;
}

/**
 * Keep the persisted status in sync with the current time. Paid access always
 * takes priority; otherwise a user with a registration date gets 72 hours of
 * trial access, then becomes unpaid.
 */
async function normalizeSubscription(user: UserRecord): Promise<UserRecord> {
  const now = new Date();

  if (user.subscriptionStatus === "paid") {
    if (user.expiryDate && user.expiryDate > now) {
      return user;
    }

    const [expiredPaidUser] = await db
      .update(usersTable)
      .set({ subscriptionStatus: "unpaid", expiryDate: null })
      .where(eq(usersTable.id, user.id))
      .returning();
    return expiredPaidUser;
  }

  const trialExpiry = trialExpiryFor(user);
  if (trialExpiry && trialExpiry > now) {
    if (user.subscriptionStatus !== "trial") {
      const [trialUser] = await db
        .update(usersTable)
        .set({ subscriptionStatus: "trial" })
        .where(eq(usersTable.id, user.id))
        .returning();
      return trialUser;
    }
    return user;
  }

  if (user.subscriptionStatus !== "unpaid") {
    const [unpaidUser] = await db
      .update(usersTable)
      .set({ subscriptionStatus: "unpaid" })
      .where(eq(usersTable.id, user.id))
      .returning();
    return unpaidUser;
  }

  return user;
}

function serializeUser(user: UserRecord, now = new Date()) {
  const trialExpiryDate = trialExpiryFor(user);
  const isTrialActive =
    user.subscriptionStatus === "trial" &&
    trialExpiryDate !== null &&
    trialExpiryDate > now;
  const isPaidActive =
    user.subscriptionStatus === "paid" &&
    user.expiryDate !== null &&
    user.expiryDate > now;

  return {
    ...user,
    registrationDate: user.registrationDate?.toISOString() ?? null,
    expiryDate: user.expiryDate?.toISOString() ?? null,
    trialExpiryDate: trialExpiryDate?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    isAdmin: user.telegramId === ADMIN_ID,
    isTrialActive,
    isSubscriptionActive: isTrialActive || isPaidActive,
  };
}

/** POST /users/register — upsert user, return with isAdmin flag */
router.post("/users/register", async (req, res): Promise<void> => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { telegramId, name, childName, grade } = parsed.data;
  const childProfileUpdate = {
    ...(childName !== undefined ? { childName: childName.trim() || null } : {}),
    ...(grade !== undefined ? { grade: grade.trim() || null } : {}),
  };

  // Upsert: insert or update name on conflict
  const existing = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.telegramId, telegramId));

  let user;
  if (existing.length > 0) {
    [user] = await db
      .update(usersTable)
      .set({ name, ...childProfileUpdate })
      .where(eq(usersTable.telegramId, telegramId))
      .returning();
  } else {
    [user] = await db
      .insert(usersTable)
      .values({ telegramId, name, childName: childName?.trim() || null, grade: grade?.trim() || null, subscriptionStatus: "trial" })
      .returning();
  }

  user = await normalizeSubscription(user);
  const response = RegisterUserResponse.parse(serializeUser(user));

  res.json(response);
});

/** GET /users/:telegramId — get subscription status */
router.get("/users/:telegramId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.telegramId) ? req.params.telegramId[0] : req.params.telegramId;
  const params = GetUserParams.safeParse({ telegramId: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.telegramId, params.data.telegramId));

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const finalUser = await normalizeSubscription(user);
  const response = GetUserResponse.parse(serializeUser(finalUser));

  res.json(response);
});

export default router;
