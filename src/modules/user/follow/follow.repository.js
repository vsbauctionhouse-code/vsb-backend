import UserFollow from "./follow.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import httpContext from "express-http-context";
import Auction from "../../admin/auction/auction.model.js";
import { AuctionFollow } from "./follow.model.js";
import { Bid } from "../bid/bid.model.js";

class userFollowRepository {

    async followProductOrLot(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const auctionId = new mongoose.Types.ObjectId(req.auctionId);
            const query = {
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
                auctionId
            };

            if (req.productId) {
                query.productId = new mongoose.Types.ObjectId(req.productId);
            }

            if (req.lotId) {
                query.lotId = new mongoose.Types.ObjectId(req.lotId);
            }

            const follow = await UserFollow.findOne(query);
            console.log(query);
            if (!follow) {
                await UserFollow.create({
                    ...query,
                    auctionId,
                    isFollow: true,
                });
            } else {
                await UserFollow.updateOne(
                    { _id: follow._id },
                    { $set: { isFollow: !follow.isFollow } },
                );
            }
            console.log('follow' , follow)

            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async getFollows(req) {
    //     try {
    //         const loginDetail = httpContext.get("loginDetails");

    //         const filter = {
    //             userId: new mongoose.Types.ObjectId(loginDetail.loginId),
    //             auctionId: new mongoose.Types.ObjectId(req.auctionId),
    //             isFollow: true,
    //             isActive: true
    //         };

    //         // -----------------------------
    //         // PRODUCT FOLLOW
    //         // -----------------------------
    //         if (req.type === "product") {
    //             let followProducts = await UserFollow.find(filter)
    //                 .populate({
    //                     path: "productId",
    //                     select: "productName productPhotos estimatePrice reservePrice",
    //                     match: { isActive: true }
    //                 })

    //                 .select("productId -_id")
    //                 .lean();


    //             // remove nulls
    //             let data = followProducts.filter(f => f.productId != null);
    //              //Apply search
    //             if (req.searchData) {
    //                 const search = req.searchData.toLowerCase();

    //                 data = data.filter(f =>
    //                     f.productId.productName?.toLowerCase().includes(search)
    //                 );
    //             }
    //             const productIds = data.map(f => f.productId._id);

    //             const bidAgg = await Bid.aggregate([
    //                 { $match: { productId: { $in: productIds } } },
    //                 { $sort: { bidAmount: -1 } },
    //                 {
    //                     $group: {
    //                         _id: "$productId",
    //                         currentBid: { $first: "$bidAmount" }
    //                     }
    //                 }
    //             ]);

    //             const bidMap = new Map(bidAgg.map(b => [b._id.toString(), b.currentBid]));

    //             data = data.map(f => ({
    //                 ...f,
    //                 currentBid: bidMap.get(f.productId._id.toString()) || 0
    //             }));


               

    //             return data;
    //         }

    //         // -----------------------------
    //         // LOT FOLLOW
    //         // -----------------------------
    //         if (req.type === "lot") {
    //             let followLots = await UserFollow.find(filter)
    //                 .populate({
    //                     path: "lotId",
    //                     select: "lotName lotImage estimatePrice reservePrice",
    //                     match: { isActive: true }
    //                 })
    //                 .select("lotId -_id")
    //                 .lean();

    //             let data = followLots.filter(f => f.lotId != null);

    //             // Apply search
    //             if (req.searchData) {
    //                 const search = req.searchData.toLowerCase();

    //                 data = data.filter(f =>
    //                     f.lotId.lotName?.toLowerCase().includes(search)
    //                 );
    //             }

    //             return data;
    //         }

    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async getFollowsWeb(req) {
    try {
        const loginDetail = httpContext.get("loginDetails");

        const auctionObjectId = new mongoose.Types.ObjectId(req.auctionId);

        const filter = {
            userId: new mongoose.Types.ObjectId(loginDetail.loginId),
            auctionId: auctionObjectId,
            isFollow: true,
            isActive: true
        };
        console.log("filter" , filter)

        // Auction details (separate query, same as auctionProductsWeb)
        const auctionPromise = Auction.find({ _id: auctionObjectId, isActive: true })
            .select("startDate endDate streamURL title auctionImage")
            .lean();

        // -----------------------------
        // PRODUCT FOLLOW
        // -----------------------------
        if (req.type === "product") {
            const [followProducts, auction] = await Promise.all([
                UserFollow.find(filter)
                    .populate({
                        path: "productId",
                        select: "productName productPhotos estimatePrice reservePrice",
                        match: { isActive: true }
                    })
                    .select("productId isFollow -_id")
                    .lean(),
                auctionPromise
            ]);

            // remove nulls
            let data = followProducts.filter(f => f.productId != null);

            // search
            if (req.searchData) {
                const search = req.searchData.toLowerCase();
                data = data.filter(f =>
                    f.productId.productName?.toLowerCase().includes(search)
                );
            }

            const productIds = data.map(f => f.productId._id);

            const bidAgg = await Bid.aggregate([
                { $match: { auctionId: auctionObjectId, productId: { $in: productIds } } },
                { $sort: { bidAmount: -1 } },
                {
                    $group: {
                        _id: "$productId",
                        currentBid: { $first: "$bidAmount" }
                    }
                }
            ]);

            const bidMap = new Map(bidAgg.map(b => [b._id.toString(), b.currentBid]));

            data = data.map(f => ({
                ...f,
                currentBid: bidMap.get(f.productId._id.toString()) || 0,
            }));

            return {
                products: data,
                auction,
                auctionId: req.auctionId
            };
        }

        // -----------------------------
        // LOT FOLLOW
        // -----------------------------
        if (req.type === "lot") {
            const [followLots, auction] = await Promise.all([
                UserFollow.find(filter)
                    .populate({
                        path: "lotId",
                        select: "lotName lotImage estimatePrice reservePrice",
                        match: { isActive: true }
                    })
                    .select("lotId isFollow -_id")
                    .lean(),
                auctionPromise
            ]);

            let data = followLots.filter(f => f.lotId != null);

            if (req.searchData) {
                const search = req.searchData.toLowerCase();
                data = data.filter(f =>
                    f.lotId.lotName?.toLowerCase().includes(search)
                );
            }

            const lotIds = data.map(f => f.lotId._id);

            const bidAgg = await Bid.aggregate([
                { $match: { auctionId: auctionObjectId, lotId: { $in: lotIds } } },
                { $sort: { bidAmount: -1 } },
                {
                    $group: {
                        _id: "$lotId",
                        currentBid: { $first: "$bidAmount" }
                    }
                }
            ]);

            const bidMap = new Map(bidAgg.map(b => [b._id.toString(), b.currentBid]));

            data = data.map(f => ({
                ...f,
                currentBid: bidMap.get(f.lotId._id.toString()) || 0,
            }));

            console.log("auction" , auction)

            return {
                lots: data,
                auction,
                auctionId: req.auctionId
            };
        }

    } catch (error) {
        throw new baseError(500, error);
    }
}

     async getFollows(req) {
        try {
            const loginDetail = httpContext.get("loginDetails");

            const filter = {
                userId: new mongoose.Types.ObjectId(loginDetail.loginId),
                auctionId: new mongoose.Types.ObjectId(req.auctionId),
                isFollow: true,
                isActive: true
            };
            console.log(filter);
            // -----------------------------
            // PRODUCT FOLLOW
            // -----------------------------
            if (req.type === "product") {
                let followProducts = await UserFollow.find(filter)
                    .populate({
                        path: "productId",
                        select: "productName productPhotos estimatePrice reservePrice",
                        match: { isActive: true }
                    })

                    .select("productId isFollow -_id")
                    .lean();

            console.log("follow.............................",followProducts)
                // remove nulls
                let data = followProducts.filter(f => f.productId != null);
                 //Apply search
                if (req.searchData) {
                    const search = req.searchData.toLowerCase();

                    data = data.filter(f =>
                        f.productId.productName?.toLowerCase().includes(search)
                    );
                }
                const productIds = data.map(f => f.productId._id);

                const bidAgg = await Bid.aggregate([
                    { $match: { productId: { $in: productIds } } },
                    { $sort: { bidAmount: -1 } },
                    {
                        $group: {
                            _id: "$productId",
                            currentBid: { $first: "$bidAmount" }
                        }
                    }
                ]);

                const bidMap = new Map(bidAgg.map(b => [b._id.toString(), b.currentBid]));

                data = data.map(f => ({
                    ...f,
                    currentBid: bidMap.get(f.productId._id.toString()) || 0,
                }));



                return data;
            }

            // -----------------------------
            // LOT FOLLOW
            // -----------------------------
            if (req.type === "lot") {
                let followLots = await UserFollow.find(filter)
                    .populate({
                        path: "lotId",
                        select: "lotName lotImage estimatePrice reservePrice",
                        match: { isActive: true }
                    })
                    .select("lotId isFollow -_id")
                    .lean();

                let data = followLots.filter(f => f.lotId != null);

                // Apply search
                if (req.searchData) {
                    const search = req.searchData.toLowerCase();

                    data = data.filter(f =>
                        f.lotId.lotName?.toLowerCase().includes(search)
                    );
                }

                const lotIds = data.map(f => f.lotId._id);

                const bidAgg = await Bid.aggregate([
                    { $match: { lotId: { $in: lotIds } } },
                    { $sort: { bidAmount: -1 } },
                    {
                        $group: {
                            _id: "$lotId",
                            currentBid: { $first: "$bidAmount" }
                        }
                    }
                ]);

                const bidMap = new Map(bidAgg.map(b => [b._id.toString(), b.currentBid]));
                

                data = data.map(f => ({
                    ...f,
                    currentBid: bidMap.get(f.lotId._id.toString()) || 0,
                }));
                console.log(data)

                return data;
            }

        } catch (error) {
            throw new baseError(500, error);
        }
    }



    async followAuction(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const auctionId = new mongoose.Types.ObjectId(req.auctionId);
            const query = {
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
            };

            const follow = await AuctionFollow.findOne(query);
            if (!follow) {
                await AuctionFollow.create({
                    ...query,
                    auctionId,
                    isFollow: true,
                });
            } else {
                await AuctionFollow.updateOne(
                    { _id: follow._id },
                    { $set: { isFollow: !follow.isFollow } },
                );
            }

            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new userFollowRepository();
