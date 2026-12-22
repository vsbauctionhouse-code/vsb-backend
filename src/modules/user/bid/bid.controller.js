import baseError from "../../../error/base.error.js";
import bidService from "./bid.service.js";
import response from "../../../utils/response.js";
import razorpayService from "../../../utils/rajzorpay.service.js";
import {
  orderValidator,
  paymentVerifyValidator,
  bidValidator,
  currentBidValidator,
} from "./bid.validator.js";
import { bidPlaceNotification } from "../../../utils/sendNotification.js";

export async function getDepositAmount(req, resp) {
  try {
    const depositAmount = await bidService.getDepositAmount();
    console.log(depositAmount);
    return resp
      .status(200)
      .json(response(200, "depsoit amount", { depositAmount }));
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function createOrderDeposit(req, resp) {
  try {
    const { value, error } = orderValidator.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return resp
        .status(400)
        .json(response(400, "Invalid data format", error.details));
    }
    const { amount, paymentType } = value;
    let finalAmount = 0;

    if (paymentType === "DEPOSIT") {
      const actualDepositAmount = await bidService.getDepositAmount();

      if (amount !== actualDepositAmount) {
        return resp.status(400).json(response(400, "Invalid deposit amount"));
      }

      finalAmount = actualDepositAmount;
    } else {
      return resp.status(400).json(response(400, "Invalid payment type"));
    }

    const order = await razorpayService.createOrder({
      amount: finalAmount * 100,
    });

    const payload = {
      paymentType,
      orderId: order.id,
      amount: finalAmount,
    };

    const userInfo = await bidService.addPayment(payload);
    const responseData = {
      paymentOrderId: order.id,
      key: process.env.RAZOR_API_KEY,
      amount: order.amount,
      currency: order.currency,
      mobileNo: userInfo.mobileNo,
      fullName: userInfo.fullName,
      email: userInfo.email,
    };
    return resp
      .status(201)
      .json(response(201, "Order created successfully", responseData));
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error.message || "Internal Server Error"));
  }
}

export async function verifyPayment(req, resp) {
  try {
    const webhookSignature = req.headers["x-razorpay-signature"];

    const isValidSignature = await razorpayService.verifyWebhookSignature({
      rawBody: req.body,
      signature: webhookSignature,
    });
    console.log(req.body);
    console.log(isValidSignature);
    if (!isValidSignature) {
      return resp.status(400).json(response(400, "Invalid webhook signature"));
    }

    const { event, payload } = JSON.parse(req.body);

    if (event !== "payment.captured") {
      return resp.status(200).json(response(200, "Event ignored"));
    }

    const paymentEntity = payload.payment.entity;
    const orderId = paymentEntity.order_id;
    const paymentId = paymentEntity.id;

    const payment = await bidService.paymentDetails(orderId);
    if (!payment) {
      return resp.status(404).json(response(404, "Payment not found"));
    }

    if (payment.status === "PAID") {
      return resp.status(200).json(response(200, "Already processed"));
    }

    if (payment.paymentType === "DEPOSIT") {
      console.log("ra........................................");

      await bidService.updatePaymentStatus({
        orderId: payment.orderId,
        paymentId,
        status: "PAID",
      });

      console.log("Payment status updated");

      console.log("Calling addDeposit with:", {
        status: "paid",
        paymentId: payment._id,
        userId: payment.userId,
      });

      const depositResult = await bidService.addDeposit({
        status: "paid",
        paymentId: payment._id,
        userId: payment.userId,
      });

      console.log("addDeposit result:", depositResult);

      console.log("reached");
    } else {
      return resp.status(400).json(response(400, "Unsupported payment type"));
    }

    return resp
      .status(200)
      .json(response(200, "Payment verified successfully"));
  } catch (error) {
    console.error("========== WEBHOOK ERROR ==========");
    console.error("Message:", error.message);
    console.error("Stack:", error.stack);
    console.error("===================================");

    return resp
      .status(500)
      .json(response(500, error.message || "Internal Server Error"));
  }
}

export async function placeBid(req, resp) {
  try {
    const isDepositPaid = await bidService.isDepositPaid(req);
    if (!isDepositPaid) {
      return resp.status(400).json(response(400, "pay the deposit amount"));
    }
    req.body.bidAmount = Number(req.body.bidAmount);
    const { value, error } = bidValidator.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      return resp
        .status(400)
        .json(response(400, "invalid data format", error.details));
    }

    const { auctionId, productId, lotId, bidAmount, sellerId } = value;
    const targetId = productId || lotId;

    if (!auctionId || !targetId) {
      return resp
        .status(400)
        .json(response(400, "Auction and Product/Lot is required"));
    }

    // Get estimate price
    const reservePrice = productId
      ? await bidService.productReservePrice(productId)
      : await bidService.lotReservePrice(lotId);

    // Get highest bid
    const highestBid = await bidService.highestbid({
      auctionId,
      productId: productId || null,
      lotId: lotId || null,
    });

    //Get stepBid
    const stepBid = productId
      ? await bidService.productStepBid(productId)
      : await bidService.lotStepBid(lotId);
    console.log("stepBid", stepBid);
    const minimumAllowedBid =
      highestBid > 0 ? highestBid + stepBid : reservePrice;

    if (bidAmount < minimumAllowedBid) {
      return resp.status(400).json(
        response(400, `Bid must be at least ${minimumAllowedBid}`),
        // response(400, `Bid must be at least ${stepBid} more than currentBid`)
      );
    }

    const paylaod = {
      auctionId: value.auctionId,
      productId: value.productId,
      lotId: value.lotId,
      userId: value.userId,
      bidAmount: value.bidAmount,
      sellerId: value.sellerId || null,
    };

    const bidData = await bidService.addBid(paylaod);
    await bidPlaceNotification(bidData);
    console.log(bidData);
    return resp.status(200).json(response(200, "bid placed successfully"));
  } catch (error) {
    console.log(error);
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function currentBid(req, resp) {
  try {
    const { value, error } = currentBidValidator.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      return resp
        .status(400)
        .json(response(400, "invalid data format", error.details));
    }
    const { auctionId, productId, lotId } = value;
    const currentBid = await bidService.highestbid({
      auctionId,
      productId: productId || null,
      lotId: lotId || null,
    });
    return resp.status(200).json(response(200, "current bid", { currentBid }));
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function userBids(req, resp) {
  try {
    const userBids = await bidService.userBids(req.query);
    console.log("userBids", userBids);
    const baseUrl = process.env.BASE_URL;
    const updatedData = userBids.finalResult.map((item) => {
      // LOT photo (string)
      // if (item.photos && typeof item.photos === "string") {
      //     item.photos = baseUrl + item.photos;
      // }

      if (item.photos) {
        if (typeof item.photos === "string") {
            item.photos = [baseUrl + item.photos];
        } else if (Array.isArray(item.photos)) {
            item.photos = item.photos.map(photo => process.env.baseUrl + photo);
        }
        // if (typeof item.photos === "string") {
        //   item.photos = [item.photos];
        // }
      }

      // PRODUCT photos (array)
      if (Array.isArray(item.photos)) {
          item.photos = item.photos.map(photo => baseUrl + photo[0]);
      }

      // if (Array.isArray(item.photos) && item.photos.length > 0) {
      //   item.photos = baseUrl + item.photos[0];
      // }
      return item;
    });
    return resp
      .status(200)
      .json(
        response(200, "list of userBids", {
          data: updatedData,
          auctionDate: userBids.auctionDate[0],
        }),
      );
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function userBidsWeb(req, resp) {
  try {
    const userBids = await bidService.userBidsWeb(req.query);
    console.log("userBids", userBids);
    const baseUrl = process.env.BASE_URL;
    const updatedData = userBids.finalResult.map((item) => {
      if (item.photos) {
        if (typeof item.photos === "string") {
          item.photos = [item.photos];
        }
      }

      if (Array.isArray(item.photos) && item.photos.length > 0) {
        item.photos = baseUrl + item.photos[0];
      }
      return item;
    });
     const global = userBids.auction
            .map((a) => ({
                ...a,
                auctionImage: a.auctionImage ? `${process.env.BASE_URL}${a.auctionImage}` : null
            }))[0] || null;

    return resp
      .status(200)
      .json(
        response(200, "list of userBids", {
          data: updatedData,
          global
        }),
      );
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function getAuctionIds(req, resp) {
  try {
    const auctionIds = await bidService.getAuctionIds();
    return resp
      .status(200)
      .json(response(200, "list of auctionIds", auctionIds));
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function bidHistory(req, resp) {
  try {
    const history = await bidService.bidHistory(req.query);
    return resp.status(200).json(response(200, "bid history", history));
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function allBids(req, resp) {
  try {
    const bids = await bidService.allBids(req.query);
    return resp.status(200).json(response(200, "All bids", bids));
  } catch (error) {
    throw error;
  }
}
