import crypto from "crypto";
import Payment from "@/models/payment";

export const handleWebhook = async (c) => {
  try {


    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    const rawBody = await c.req.text();

    const razorpaySignature = c.req.header("x-razorpay-signature");

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return c.json({ message: "Invalid signature" }, 400);
    }

    const event = JSON.parse(rawBody);

    switch (event.event) {

      case "payment.captured": {
        const payment = event.payload.payment.entity;

        await Payment.findOneAndUpdate(
          { orderId: payment.order_id, status: { $ne: "paid" } },
          {
            $set: {
              status: "paid",
              paymentId: payment.id,
              meta: payment
            }
          }
        );
        break;
      }

      default:
        break;
    }

    return c.json({ received: true });

  } catch (error) {

    console.error("Razorpay webhook error:", error);

    return c.json(
      { message: "Webhook processing failed" },
      500
    );
  }
};