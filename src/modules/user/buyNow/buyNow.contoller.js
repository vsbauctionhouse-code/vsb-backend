import buyNowService from "./buyNow.service.js";
import response from "../../../utils/response.js";
import { purchaseValidator, verifyPaymentValidator } from "./buyNow.validator.js";
import razorpayService from "../../../utils/rajzorpay.service.js";
import { sendBuyNotificationToAdmin } from "../../../utils/sendNotification.js";
const BASE_URL = process.env.BASE_URL;
import parseArrayField from "../../../utils/arrayparse.js";


export async function getBuyNow(req, resp) {
    try {
        const buyNow = await buyNowService.getBuyNow(req.query);
        const formattedResponse = buyNow.productIds.map((p) => {
            return {
                ...p,
                productPhotos: p.productPhotos.map((img) => {
                    return `${BASE_URL}${img}`
                })
            }

        })

        resp.status(200).json(
            response(200, "buy now list", {
                data: formattedResponse,
                totalPages: buyNow.totalPages
            })
        );
    } catch (error) {
        console.log(error);
        return resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}

export async function addUserPurchase(req, resp) {
    try {

        req.body.productId = parseArrayField(req.body.productId);
        const { value, error } = purchaseValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error || !value) {
            return resp.status(400).json(
                response(400, "invalid data format", error?.details || [])
            );
        }

        // get product price
        const productSellPrice = await buyNowService.productSellPrice(value);

        if (!productSellPrice) {
            return resp.status(404).json(
                response(404, "Product not found")
            );
        }

        //create razorpay order
        const razorpayOrder = await razorpayService.createOrder({
            amount: productSellPrice * 100
        });

        //add payment
        const payload = {
            paymentType: "BUYNOW",
            orderId: razorpayOrder.id,
            amount: productSellPrice,
        };

        await buyNowService.addPayment(payload);

        //create BuyNow record
        const buyNow = await buyNowService.addUserPurchase({
            productId: value.productId,
            addressId: value.addressId,
            price: productSellPrice,
            deliveryType: value.deliveryType,
            paymentStatus: "pending",
            razorpayOrderId: razorpayOrder.id
        });

        const userInfo = await buyNowService.getUserInfo(req);
        const responseData = {
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            buyNowId: buyNow._id,
            key: process.env.RAZOR_API_KEY,
            mobileNo: userInfo.mobileNo,
            fullName: userInfo.fullName,
            email: userInfo.email,
            currency: razorpayOrder.currency
        }

        //  await sendBuyNotificationToAdmin()
        return resp.status(200).json(
            response(200, "Order created", responseData)
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function verifyOrder(req, resp) {
    try {
        const webhookSignature = req.headers["x-razorpay-signature"];

        const isValidSignature = await razorpayService.verifyWebhookSignature({
            rawBody: req.body,
            signature: webhookSignature
        });

        if (!isValidSignature) {
            return resp.status(400).json(response(400, "Invalid webhook signature"));
        }

        const { event, payload } = JSON.parse(req.body);

        if (event !== "payment.captured") {
            return resp.status(200).json(response(200, "Event ignored"));
        }

        const paymentEntity = payload.payment.entity;
        const razorpay_order_id = paymentEntity.order_id;
        const razorpay_payment_id = paymentEntity.id;

        const existingPayment = razorpay_order_id;
        if (existingPayment?.status === "captured") {
            return resp.status(200).json(response(200, "Already processed"));
        }


        //update payment
        const payment = await buyNowService.updatePayment({
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id
        })



        // await sendBuyNotificationToAdmin()

        // update buyNow order
        const purchase = await buyNowService.updateOrderStatus({
            razorpayOrderId: razorpay_order_id,
            paymentId: payment._id
        });

        //remove product from buyNow list
        await buyNowService.removeItem(purchase.productId);

        const orderDetails = await buyNowService.getOrderDetails(purchase._id);

        try {
            await sendBuyNotificationToAdmin(orderDetails);
        } catch (notifyError) {
            console.error("Failed to send admin notification:", notifyError);
        }

        return resp.status(200).json(
            response(200, "Payment verified successfully")
        );
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

// export async function purchaseHistory(req, resp) {
//     try {
//         const purchaseHistory = await buyNowService.purchaseHistory(req);

//         const updatedData = purchaseHistory.map((item) => ({
//             ...item,
//             productId: item.productId.map((product) => ({
//                 ...product,
//                 productPhotos: product.productPhotos.map(
//                     (photo) => `${BASE_URL}${photo}`
//                 ),
//             })),
//         }));

//         resp.status(200).json(
//             response(200, "purchase history", updatedData)
//         );

//     } catch (error) {
//         return resp.status(500).json(
//             response(500, error.message || "Internal Server Error")
//         );
//     }
// }

export async function purchaseHistory(req, resp) {
    try {
        const result = await buyNowService.purchaseHistory(req);

        console.log("History Result:", result);

        let updatedData = [];

        // 1. Normal Purchase History
        if (req.query.type === "PURCHASE_HISTORY") {

            updatedData = result.purchaseHistory.map((item) => ({
                ...item,
                productId: item.productId
                    ? item.productId.map((product) => ({
                        ...product,
                        productPhotos: (product.productPhotos || []).map(
                            (photo) => `${BASE_URL}${photo}`
                        )
                    }))
                    : []
            }));

        }

        // 2. Auction Invoice History
        else if (req.query.type === "INVOICE_HISTORY") {

            updatedData = result.invoiceHistory.map((item) => ({
                ...item,
                invoiceUrl: item.invoiceUrl || null,
                productId: item.productId
                    ? {
                        ...item.productId,
                        productPhotos: (item.productId.productPhotos || []).map(
                            (photo) => `${BASE_URL}${photo}`
                        )
                    }
                    : null
            }));

        } else {
            return resp.status(400).json(
                response(400, "Please provide a valid history type")
            );
        }

        return resp.status(200).json(
            response(200, "History fetched successfully", updatedData)
        );

    } catch (error) {
        console.log("Purchase History Error:", error);

        return resp.status(error.statusCode || 500).json(
            response(error.statusCode || 500, error.message || "Internal Server Error")
        );
    }
}

// export async function purchaseHistory(req, resp) {
//     try {
//         const purchaseHistory = await buyNowService.purchaseHistory(req);
//         console.log("purchaseHistory" , purchaseHistory)

//         let updatedData = [];

//         // 1. Normal Purchase History
//         if (req.query.type === "PURCHASE_HISTORY") {

//             updatedData = purchaseHistory.map((item) => ({
//                 ...item,
//                 productId: item.productId
//                     ? {
//                         ...item.productId,
//                         productPhotos: (item.productId.productPhotos || []).map(
//                             (photo) => `${BASE_URL}${photo}`
//                         )
//                     }
//                     : null
//             }));

//         }

//         // 2. Auction Invoice History
//         else if (req.query.type === "INVOICE_HISTORY") {

// console.log("pur" , purchaseHistory)
//             updatedData = purchaseHistory.map((item) => ({
//                 ...item,
//                 invoiceUrl: item.invoiceUrl
//                     ? `${BASE_URL}${item.invoiceUrl}`
//                     : null,

//                 productId: item.productId
//                     ? {
//                         ...item.productId,
//                         productPhotos: (item.productId.productPhotos || []).map(
//                             (photo) => `${BASE_URL}${photo}`
//                         )
//                     }
//                     : null
//             }));
//             console.log(updatedData , "update")

//         }

//         console.log("updatedData" , updatedData)

//         return resp.status(200).json(
//             response(200, "History fetched successfully", updatedData)
//         );

//     } catch (error) {
//         return resp.status(error.statusCode || 500).json(
//             response(error.statusCode || 500, error.message || "Internal Server Error")
//         );
//     }
// }

export async function purchaseHistoryWeb(req, resp) {
    try {
        const purchaseHistory = await buyNowService.purchaseHistoryWeb(req);

        return resp.status(200).json(
            response(200, "Purchase history fetched successfully", purchaseHistory)
        );

    } catch (error) {
        console.log("Purchase History Web Error:", error);

        return resp.status(error.statusCode || 500).json(
            response(
                error.statusCode || 500,
                error.message || "Internal Server Error"
            )
        );
    }
}

// export async function purchaseHistoryWeb(req, resp) {
//     try {
//         const purchaseHistory = await buyNowService.purchaseHistoryWeb(req.query)
//         resp.status(200).json(
//             response(200, "purchase history", purchaseHistory)
//         );

//     } catch (error) {
//         return resp.status(500).json(
//             response(500, error.message || "Internal Server Error")
//         );
//     }
// }

export async function updateCart(req, resp) {
    try {
        let { productIds } = req.query;
        productIds = parseArrayField(productIds);
        const cartData = await buyNowService.updateCart(productIds);
        let totalPrice = 0;
        let inStock = [];
        let outOfStock = [];

        (cartData.productIds || []).forEach(item => {
            const updatedItem = {
                ...item,
                productPhotos: (item.productPhotos || []).map(
                    img => `${BASE_URL}${img}`
                )
            };

            if (item.isActive) {
                totalPrice += item.sellPrice || 0;
                inStock.push(updatedItem);
            } else {
                outOfStock.push(updatedItem);
            }
        });

        resp.status(200).json(
            response(200, "updated cart", {
                totalPrice,
                inStock,
                outOfStock
            })
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}