// import cron from "node-cron";
// import Auction from "../modules/admin/auction/auction.model.js";
// import bidService from "../modules/admin/bid/bid.service.js";
// import { sendWinNotification, sendWinNotificationToAdmin, sendAuctionLiveNotification } from "../utils/sendNotification.js";

// import { AuctionFollow } from "../modules/user/follow/follow.model.js";
// import invoiceService from "../modules/admin/invoice/invoice.service.js";

// cron.schedule("* * * * *", async () => {
//     try {
//         console.log("Checking for expired auctions...");

//         const now = new Date();

//         const auctions = await Auction.find({
//             endDate: { $lte: now },
//             isActive: true
//         }).lean();

//         for (const auction of auctions) {
//             const auctionId = auction._id;

//             console.log("Processing auction:", auctionId);

//             //Products
//             if (auction.productId?.length) {
//                 for (const p of auction.productId) {
//                     if (p.isActive) {

//                         const result = await bidService.stopBidOnProductInAuction({
//                             auctionId,
//                             productId: p.productId
//                         });
//                         console.log("stopBidOnProductInAuction result:", JSON.stringify(result, null, 2));


//                         if (!result) continue;
//                         //SEND NOTIFICATION
//                         if (result) {
//                             const { user, auction, item } = result;
//                             console.log("user", user)
//                             if (result.winningBid) {
//                                 try {
//                                     await invoiceService.createWinnerInvoice(result);
//                                     console.log("invoice",invoiceService )
//                                 } catch (error) {
//                                     console.error("Product invoice generation failed:", error);
//                                 }
//                             }

//                             if (user?.fcmToken) {
//                                 await sendWinNotification({
//                                     auction: auction?.title,
//                                     item: item,
//                                     fcmToken: user?.fcmToken,
//                                     userId: user?._id
//                                 });
//                                 console.log('win fcm', user)
//                             }
//                             await sendWinNotificationToAdmin({
//                                 auction: auction?.title,
//                                 userId: user?._id,

//                             })
//                         }
//                     }
//                 }
//             }

//             //Lots
//             if (auction.lotId?.length) {
//                 for (const l of auction.lotId) {
//                     if (l.isActive) {

//                         const result = await bidService.stopBidOnProductInAuction({
//                             auctionId,
//                             lotId: l.lotId
//                         });
//                         if (!result) continue;
//                         //SEND NOTIFICATION
//                         if (result) {
//                             const { user, auction, item } = result;
//                             console.log("lot user", user)
//                             if (result.winningBid) {
//                                 try {
//                                     await invoiceService.createWinnerInvoice(result);
//                                 } catch (error) {
//                                     console.error("Lot invoice generation failed:", error);
//                                 }
//                             }

//                             if (user?.fcmToken) {
//                                 await sendWinNotification({
//                                     auction: auction?.title,
//                                     item: item,
//                                     fcmToken: user?.fcmToken,
//                                     userId: user?._id
//                                 });
//                             }
//                             await sendWinNotificationToAdmin({
//                                 auction: auction?.title,
//                                 userId: user?._id,

//                             })
//                         }
//                     }
//                 }
//             }
//         }

//     } catch (error) {
//         console.error("Auction Scheduler Error:", error);
//     }
// });

// cron.schedule("*/10 * * * * *", async () => {
//     try {
//         console.log("Checking LIVE auctions...");

//         const now = new Date();

//         //  remove strict endDate dependency + add buffer safety
//         const auctions = await Auction.find({
//             startDate: { $lte: now },
//             isActive: true,
//             isLiveNotified: { $ne: true }
//         }).lean();

//         console.log("auction", auctions);
//         if (!auctions.length) return;

//         for (const auction of auctions) {
//             console.log("🔴 LIVE Auction:", auction.title);

//             //added isActive filter
//             const followers = await AuctionFollow.find({
//                 auctionId: auction._id,
//                 isFollow: true,
//                 isActive: true
//             })
//                 .populate({
//                     path: "userId",
//                     select: "_id fcmToken"
//                 })
//                 .lean();

//             if (!followers.length) {
//                 console.log("No followers for auction:", auction.title);

//                 // still mark notified to avoid rechecking again & again
//                 await Auction.updateOne(
//                     { _id: auction._id },
//                     { $set: { isLiveNotified: true } }
//                 );

//                 continue;
//             }

//             // Send notification
//             for (const follower of followers) {
//                 const token = follower.userId?.fcmToken;
//                 const userId = follower.userId?._id;

//                 if (!token) continue;

//                 console.log("token and user", token, userId);

//                 try {
//                     await sendAuctionLiveNotification({
//                         auction: auction.title,
//                         fcmToken: token,
//                         userId
//                     });
//                 } catch (err) {
//                     console.error("Notification error:", err);
//                 }
//             }

//             // Mark auction as notified
//             await Auction.updateOne(
//                 { _id: auction._id },
//                 { $set: { isLiveNotified: true } }
//             );

//             console.log("Notification sent for:", auction.title);
//         }

//     } catch (error) {
//         console.error("LIVE Auction Scheduler Error:", error);
//     }
// });