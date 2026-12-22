import bidService from "./bid.service.js";
import response from "../../../utils/response.js";
const BASE_URL = process.env.BASE_URL;
// import { generateInvoice } from "../../../utils/invoice.js";
import { sendWinNotification } from "../../../utils/sendNotification.js";

export async function allBidsOnProductByAuction(req, resp) {
    try {
        const bids = await bidService.allBidsOnProductByAuction(req.query);
        return resp.status(200).json(
            response(200, "list of bids", bids)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function stopBidOnProductInAuction(req, resp) {
    try {
        const stop = await bidService.stopBidOnProductInAuction(req.body);
        console.log(stop);
        if (!stop) {
            return resp.status(400).json(
                response(400, "Atleast One Bid Required")
            );
        }

        const { auction, user, item } = stop;

        const itemName =
            typeof item === "string"
                ? item
                : item?.productName || item?.lotName || "Item";

        const messageData = {
            auction: auction?.title || "",
            fcmToken: user?.fcmToken,
            userId: user?._id,
            item: itemName
        };
        console.log(messageData, "messsage");
        if (user?.fcmToken) {
            await sendWinNotification(messageData);
        }

        // await generateInvoice({
        //     auctionId: auction?._id,
        //     userId: user?._id,
        //     item: itemName,
        //     amount: stop?.amount || 0
        // });

        return resp.status(200).json(
            response(200, "Successfully stopped")
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function winners(req, resp) {
    try {
        const winners = await bidService.winners(req.query);
        const formattedResponse = {
            ...winners,
            data: winners.data.map((w) => {
                return {
                    ...w,
                    auctionImage: BASE_URL + w.auctionImage,
                    profilePhoto: BASE_URL + w.profilePhoto
                }
            })
        }
        // const formattedResponse = winners.map((w) => {
        //     return {
        //         ...w,
        //         auctionImage: BASE_URL + w.auctionImage,
        //         profilePhoto: BASE_URL + w.profilePhoto
        //     }
        // })
        return resp.status(200).json(
            response(200, "winners", formattedResponse)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}