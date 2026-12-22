import crypto from "crypto";
import Razorpay from "razorpay";

var razorpay = new Razorpay({
  key_id: process.env.RAZOR_API_KEY,
  key_secret: process.env.RAZOR_SECRET,
});

class razorpayService {

    async createOrder({ amount, currency = "INR" }) {
        return razorpay.orders.create({ amount, currency })
    }

    async generateOrderId() {
        return "order_" + crypto.randomBytes(12).toString("hex");
    }

    async verifyPayment({ orderId, paymentId, signature }) {
        const generatedSignature = crypto
            .createHmac("sha256", process.env.RAZOR_SECRET)
            .update(orderId + "|" + paymentId)
            .digest("hex");

        return generatedSignature === signature;
    }

    async verifyWebhookSignature({ rawBody, signature }) {
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZOR_WEBHOOK_SECRET)
            .update(rawBody)
            .digest("hex");

        return expectedSignature === signature;
    }

}

export default new razorpayService();