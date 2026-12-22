import admin from "./firebase.js";
import notificationService from "../modules/user/notification/notification.service.js";
import notifyAdmin from "../modules/admin/notification/notification.service.js"
import AdminProfile from "../../src/modules/admin/auth/auth.model.js";
import userRegister from "../../src/modules/user/auth/auth.model.js"

const getAdminFcmTokens = async () => {
    try {
        const filter = {
            $or: [{ fcmToken: { $exists: true, $ne: null } }],
            isActive: true,
        }
        const admins = await AdminProfile.find(filter)
            .select("fcmToken")
            .lean();

        return admins.map((item) => item.fcmToken).filter(Boolean);
    } catch (error) {
        throw error;
    }
};

const getUserFcmTokens = async () => {
    try {
        const filter = {
            $or: [{ fcmToken: { $exists: true, $ne: null } }],
            isActive: true,
        }
        const users = await userRegister.find(filter)
            .select("fcmToken")
            .lean();
        return users.map((item) => item.fcmToken).filter(Boolean);

    } catch (error) {
        throw error
    }
}

export async function sendBuyNotificationToAdmin(orderDetails) {
    try {
        if (!orderDetails) {
            throw new Error("orderDetails is required to send buy notification");
        }

        const products = orderDetails.productId || [];
        const productNames = products.map(p => p.productName).filter(Boolean).join(", ");
        const customer = orderDetails.userId || {};

        const title = "New Buy Notification";
        const body = productNames
            ? `${productNames} — ₹${orderDetails.price} by ${customer.name || "a customer"}`
            : `New order — ₹${orderDetails.price}`;

        await notifyAdmin.saveNotification({
            title,
            body,
            type: "buyNow",
            data: {
                orderId: String(orderDetails._id),
                razorpayOrderId: orderDetails.razorpayOrderId,
                paymentId: orderDetails.paymentId?._id ? String(orderDetails.paymentId._id) : null,
                amount: orderDetails.price,
                deliveryType: orderDetails.deliveryType,
                orderStatus: orderDetails.orderStatus,
                customerName: customer.name || "N/A",
                customerEmail: customer.email || "N/A",
                customerPhone: customer.phone || "N/A",
            }
        });

        const fcmTokens = await getAdminFcmTokens();

        if (!fcmTokens || fcmTokens.length === 0) {
            console.warn("No admin FCM tokens found, skipping push notification");
            return { success: true, response: null };
        }

        const message = {
            tokens: fcmTokens,
            notification: {
                title,
                body
            },
            data: {
                type: "buyNow",
                orderId: String(orderDetails._id)
            }
        };

        const response = await admin.messaging().sendEachForMulticast(message);
        console.log(
            `Notification sent. Success: ${response.successCount}, Failed: ${response.failureCount}`
        );

        return {
            success: true,
            response
        };

    } catch (error) {
        throw error;
    }
}


export async function sendSellNotificationToAdmin(data) {
    const userName = data.userId?.fullName || "unknown";
    const categoryName = data.categoryId?.categoryName || "unknown";

    const title = "New Sell Notification";
    const body = `${userName} wants to sell - ${categoryName} with us`;

    await notifyAdmin.saveNotification({
        title,
        body,
        type: "sellRequest",
    });

    const fcmTokens = await getAdminFcmTokens();

    if (!fcmTokens || fcmTokens.length === 0) {
        console.warn("No admin FCM tokens found, skipping push notification");
        return { success: true, response: null };
    }

    const message = {
        tokens: fcmTokens,
        notification: { title, body },
        data: {
            type: "sellRequest",
            categoryName: String(categoryName),
            listingPeriod: String(data.listingPeriod ?? ""),
            userName: String(userName),
            userEmail: String(data.userId?.email ?? ""),
        },
    };

    const response = await admin.messaging().sendEachForMulticast(message);

    console.log(
        `Notification sent. Success: ${response.successCount}, Failed: ${response.failureCount}`
    );

    response.responses.forEach((r, i) => {
        if (!r.success) {
            console.error(`Token ${i}:`, r.error.code, "-", r.error.message);
        }
    });

    return { success: true, response };
}

export async function sendWinNotificationToAdmin(data) {
    try {
        const title = "Auction Winner Notification";
        const body = `${data.userName} won the auction for ${data.auction} `

        await notifyAdmin.saveNotification({
            title,
            body,
            type: "auctionWinner",
            data: {
                auctionName: data.auction,
                winnerName: fullName,
            }
        })

        const fcmTokens = await getAdminFcmTokens();

        const message = {
            tokens: fcmTokens,
            notification: {
                title: title,
                body: body
            },
            data: {
                type: "winAuction"
            }
        }
        const response = await admin.messaging().sendEachForMulticast(message);
        return response
    } catch (error) {
        throw error
    }
}

export async function sendWinNotification(data) {
    try {
        const { auction,fcmToken , item, userId } = data;

        const title = "🎉 You Win";
        const body = `You won bid on ${item} in ${auction}`;

        

        if (!fcmToken) {
            console.log("No FCM token provided");
            return;
        }

        const message = {
            token: fcmToken,
            notification: {
                title,
                body
            },
            data: {
                type: "WIN_BID",
                auction: auction?.toString() || "",
                item: item?.toString() || "",
            },
        };

        // Send notification
        const response = await admin.messaging().send(message);
        console.log("Win notification sent:", response);

        //  Save via service (NOT directly to model)
        if (userId) {
            await notificationService.saveNotification({
                userId,
                title,
                message: body,
                type: "WIN"
            });
        }

        console.log(
            `Notification sent. Success: ${response.successCount}, Failed: ${response.failureCount}`
        );

        // response.responses.forEach((r, i) => {
        //     if (!r.success) {
        //         console.error(`Token ${i}:`, r.error.code, "-", r.error.message);
        //     }
        // });

        return { success: true, response };

       

    } catch (error) {
        console.error("Win Bid Notification Error:", error);
    }
}



export async function bidPlaceNotification(data) {
    try {
        let {
            productName,
            highestBidderName,
            highestBidAmount,
            fcmTokens,
            users
        } = data;

        // 1. Validate tokens
        if (!fcmTokens || !Array.isArray(fcmTokens) || fcmTokens.length === 0) {
            console.log("No valid FCM tokens found");
            return;
        }

        // 2. Remove duplicates + invalid values
        const tokens = [...new Set(fcmTokens)].filter(Boolean);

        if (tokens.length === 0) {
            console.log("No valid tokens after filtering");
            return;
        }

        // 3. Notification content
        const title = "New Bid Placed";
        const body = `${highestBidderName} placed highest bid of ₹${highestBidAmount} on ${productName}`;

        const message = {
            tokens, // multicast
            notification: {
                title,
                body,
            },
            data: {
                type: "BID_PLACED",
                productName: String(productName || ""),
                highestBidderName: String(highestBidderName || ""),
                highestBidAmount: String(highestBidAmount || 0),
            }
        };

        // 4. Send notification
        const response = await admin.messaging().sendEachForMulticast(message);

        console.log("Notification Sent:", response.successCount);
        console.log("Notification Failed:", response.failureCount);

        // 5. Save notifications in DB
        await notificationService.saveBulkNotifications(
            users,
            title,
            body,
            "INFO"
        );

        // 6. Handle failed tokens (optional cleanup)
        if (response.failureCount > 0) {
            const failedTokens = [];

            response.responses.forEach((resp, idx) => {
                if (!resp.success) {
                    failedTokens.push(tokens[idx]);
                }
            });

            console.log("Failed Tokens:", failedTokens);

            // Optional: remove invalid tokens from DB
            // await User.updateMany(
            //   { fcmToken: { $in: failedTokens } },
            //   { $unset: { fcmToken: "" } }
            // );
        }

        return response;

    } catch (error) {
        console.error("Bid Placed Notification Error:", error);
    }
}

export async function sendAuctionLiveNotification(data) {
    try {
        const { auction, fcmToken, userId } = data;

        const title = "🔴 Auction Live Now";
        const body = `${auction} is now LIVE. Start bidding! 🔥`;

        if (!fcmToken) {
            console.log("No FCM token provided");
            return;
        }

        const message = {
            token: fcmToken,
            notification: {
                title,
                body
            },
            data: {
                type: "ALERT",
                auction: auction?.toString() || ""
            },
        };

        // Send notification
        const response = await admin.messaging().send(message);
        console.log("Auction LIVE notification sent:", response);

        // Save in DB
        if (userId) {
            await notificationService.saveNotification({
                userId,
                title,
                message: body,
                type: "AUCTION_LIVE"
            });
        }

        return response;

    } catch (error) {
        console.error("Auction LIVE Notification Error:", error);
    }
}

export async function newOrderNotificationToAdmin(data) {
    try {

    } catch (error) {
        throw error;
    }
}