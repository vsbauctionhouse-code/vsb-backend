import Auction from "../modules/admin/auction/auction.model.js";
import Lot from "../modules/admin/lot/lot.model.js";
import SellProduct from "../modules/admin/sellProduct/sellProduct.model.js";
import Product from "../modules/admin/products/product.model.js";
import mongoose from "mongoose";

async function checkProductUsage(
    productIds = [],
    {
        excludeAuctionId,
        excludeLotId,
        excludeSellProductId,
        skipBuyNowCheck = false
    } = {}
) {
    try {
        if (!productIds || productIds.length === 0) return [];

        const objectIds = productIds.map(id => new mongoose.Types.ObjectId(id));

        // Fetch product names
        const products = await Product.find({
            _id: { $in: objectIds }
        }).select("_id productName");

        const productMap = new Map(
            products.map(p => [p._id.toString(), p.productName])
        );

        // Filters
        const now = new Date();
        const auctionFilter = {
            "productId.productId": { $in: objectIds },
            isActive: true,
            endDate: { $gt: now }                                             //ignore for past auction
        };

        if (excludeAuctionId) {
            auctionFilter._id = { $ne: new mongoose.Types.ObjectId(excludeAuctionId) };
        }

        const lotFilter = {
            productIds: { $in: objectIds },
            isActive: true
        };

        if (excludeLotId) {
            lotFilter._id = { $ne: new mongoose.Types.ObjectId(excludeLotId) };
        }

        const sellFilter = {
            "productIds.productId": { $in: objectIds },
            isActive: true
        };

        if (excludeSellProductId) {
            sellFilter._id = { $ne: new mongoose.Types.ObjectId(excludeSellProductId) };
        }

        // Queries
        const [auctions, lots, sellProducts] = await Promise.all([
            Auction.find(auctionFilter).select("title productId"),
            Lot.find(lotFilter).select("lotName productIds"),
            SellProduct.find(sellFilter).select("productIds")
        ]);

        const messages = [];

        const seen = new Set();

        // Auction check

        // auctions.forEach(auction => {
        //     auction.productId.forEach(p => {
        //         const pid = p.productId.toString();

        //         if (productMap.has(pid) && !seen.has(pid)) {
        //             seen.add(pid);
        //             messages.push(
        //                 `${productMap.get(pid)} already exists in ${auction.title}`
        //             );
        //         }
        //     });
        // });
        auctions.forEach(auction => {
            const productNames = [];

            auction.productId.forEach(p => {
                const pid = p.productId.toString();

                if (productMap.has(pid) && !seen.has(pid)) {
                    seen.add(pid);
                    productNames.push(productMap.get(pid));
                }
            });

            if (productNames.length > 0) {
                messages.push(
                    `${productNames.join(", ")} already exist in ${auction.title}`
                );
            }
        });
        // Lot check

        // lots.forEach(lot => {
        //     lot.productIds.forEach(pid => {
        //         const idStr = pid.toString();

        //         if (productMap.has(idStr) && !seen.has(idStr)) {
        //             seen.add(idStr);
        //             messages.push(
        //                 `${productMap.get(idStr)} already exists in ${lot.lotName}`
        //             );
        //         }
        //     });
        // });
        lots.forEach(lot => {
            const productNames = [];

            lot.productIds.forEach(pid => {
                const idStr = pid.toString();

                if (productMap.has(idStr) && !seen.has(idStr)) {
                    seen.add(idStr);
                    productNames.push(productMap.get(idStr));
                }
            });

            if (productNames.length > 0) {
                messages.push(
                    `${productNames.join(", ")} already exist in ${lot.lotName}`
                );
            }
        });

        // BuyNow check (optional)

        // if (!skipBuyNowCheck) {
        //     sellProducts.forEach(sell => {
        //         sell.productIds.forEach(p => {
        //             const pid = p.productId.toString();

        //             if (productMap.has(pid) && !seen.has(pid)) {
        //                 seen.add(pid);
        //                 messages.push(
        //                     `${productMap.get(pid)} already exists in BuyNow`
        //                 );
        //             }
        //         });
        //     });
        // }
        if (!skipBuyNowCheck) {
            sellProducts.forEach(sell => {
                const productNames = [];

                sell.productIds.forEach(p => {
                    const pid = p.productId.toString();

                    if (productMap.has(pid) && !seen.has(pid)) {
                        seen.add(pid);
                        productNames.push(productMap.get(pid));
                    }
                });

                if (productNames.length > 0) {
                    messages.push(
                        `${productNames.join(", ")} already exist in BuyNow`
                    );
                }
            });
        }

        return messages.join("\n");;

    } catch (error) {
        throw error;
    }
}

export default checkProductUsage;
