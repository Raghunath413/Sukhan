import razorpay from "@/backend/config/razorpay";


// ================= CREATE ORDER =================
export const createOrder = async ({ amount, currency = "INR", receipt }) => {

  if (!amount || amount <= 0) {
    throw new Error("Invalid amount for Razorpay order");
  }

  try {
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // FIXED
      currency,
      receipt,
      payment_capture: 1
    });

    return order;

  } catch (error) {
    console.error("Razorpay order creation failed:", error);
    throw error;
  }
};


// ================= FETCH PAYMENT =================
export const fetchPayment = async (paymentId) => {

  if (!paymentId) throw new Error("paymentId is required");

  try {
    return await razorpay.payments.fetch(paymentId);
  } catch (error) {
    console.error("Razorpay fetch payment failed", error);
    throw error;
  }
};


// ================= REFUND PAYMENT =================
export const refundPayment = async ({ paymentId, amount }) => {

  if (!paymentId) throw new Error("paymentId is required");

  try {
    const refundData = amount
      ? { amount: Math.round(amount * 100) } // partial
      : {}; // full refund

    return await razorpay.payments.refund(paymentId, refundData);

  } catch (error) {
    console.error("Razorpay refund failed", error);
    throw error;
  }
};


// ================= FETCH ORDER =================
export const fetchOrder = async (orderId) => {

  if (!orderId) throw new Error("orderId is required");

  try {
    return await razorpay.orders.fetch(orderId);
  } catch (error) {
    console.error("Razorpay fetch order failed", error);
    throw error;
  }
};