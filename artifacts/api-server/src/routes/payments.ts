import { Router, type IRouter } from "express";
import { db, paymentScreenshotsTable } from "@workspace/db";
import { SubmitPaymentBody, SubmitPaymentResponse } from "@workspace/api-zod";

const router: IRouter = Router();

/** POST /payments/submit — user submits a payment screenshot */
router.post("/payments/submit", async (req, res): Promise<void> => {
  const parsed = SubmitPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { telegramId, userName, screenshotData } = parsed.data;

  const [screenshot] = await db
    .insert(paymentScreenshotsTable)
    .values({ telegramId, userName, screenshotData, status: "pending" })
    .returning();

  const response = SubmitPaymentResponse.parse({
    ...screenshot,
    createdAt: screenshot.createdAt.toISOString(),
    updatedAt: screenshot.updatedAt.toISOString(),
  });

  res.status(201).json(response);
});

export default router;
