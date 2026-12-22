import userFollowService from "./follow.service.js";
import response from "../../../utils/response.js";
import { followValidator } from "./follow.validator.js";
const BASE_URL = process.env.BASE_URL;

export async function followProductOrLot(req, resp) {
    try {
        const { value, error } = followValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            return resp
                .status(400)
                .json(response(400, "invalid data format", error.details));
        }

        const follow = await userFollowService.followProductOrLot(value);
        return resp.status(200).json(response(200, "success", follow));
    } catch (error) {
        return resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}

export async function getFollowsWeb(req, resp) {
    try {
        const follows = await userFollowService.getFollowsWeb(req.query);
        console.log("follows" , follows)

        // Auction details, same mapping as auctionProductsWeb
        const global = (follows.auction || [])
            .map((a) => ({
                ...a,
                auctionImage: a.auctionImage ? `${BASE_URL}${a.auctionImage}` : null
            }))[0] || null;

        let products = [];
        let lots = [];

        if (req.query.type === "product") {
            products = follows.products.map((f) => ({
                ...f.productId,
                productPhotos: (f.productId.productPhotos || []).map((img) => BASE_URL + img),
                currentBid: f.currentBid,
                isFollow: f.isFollow
            }));

            return resp
                .status(200)
                .json(response(200, "followed list", { products, global }));
        }

        if (req.query.type === "lot") {
            lots = follows.lots.map((f) => ({
                ...f.lotId,
                lotImage: f.lotId.lotImage ? BASE_URL + f.lotId.lotImage : null,
                currentBid: f.currentBid,
                isFollow: f.isFollow
            }));

            return resp
                .status(200)
                .json(response(200, "followed list", { lots, global }));
        }

        return resp
            .status(400)
            .json(response(400, "Invalid type. Use 'product' or 'lot'"));

    } catch (error) {
        return resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}

export async function getFollows(req, resp) {
    try {
        const follows = await userFollowService.getFollows(req.query);
        let formattedResposne = [];
        if (req.query.type === "product") {
            formattedResposne = follows.map((f) => {
                return {
                    ...f.productId,
                    productPhotos: f.productId.productPhotos.map((img) => BASE_URL + img),
                    currentBid: f.currentBid,
                    isFollow : f.isFollow
                };
            });
        }
        if (req.query.type == "lot") {
            formattedResposne = follows.map((f) => {
                return {
                    ...f.lotId,
                    lotImage: BASE_URL + f.lotId.lotImage,
                    currentBid: f.currentBid,
                    isFollow : f.isFollow
                }
            })
        }
        return resp
            .status(200)
            .json(response(200, "followed list", formattedResposne));
    } catch (error) {
        return resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}

export async function followAuction(req, resp) {
    try {
        if (!req.body?.auctionId) {
            return resp.status(200).json(
                response(200, "auctionId is required")
            )
        }
        const follow = await userFollowService.followAuction(req.body);
        return resp.status(200).json(response(200, "success"));
    } catch (error) {
        return resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}
