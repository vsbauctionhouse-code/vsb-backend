import UserProfile from "./profile.model.js";
import UserRegister from "../auth/auth.model.js";
import { Deposit } from "../bid/bid.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import httpContext from "express-http-context";
import Auction from "../../admin/auction/auction.model.js";
import UserFollows from "../follow/follow.model.js";
import { Bid } from "../bid/bid.model.js";

class profileRepository {
    async profileDetails() {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const id = new mongoose.Types.ObjectId(loginDetails.loginId);

            const [registerInfo, profileInfo, deposit] = await Promise.all([
                UserRegister.findOne({ _id: id })
                    .select("email fullName -_id")
                    .lean(),

                UserProfile.findOne({ userId: id })
                    .select("mobile dob profilePhoto -_id addressLine1 addressLine2 locality pincode coordinates")
                    .lean(),

                Deposit.findOne({ userId: id, status: "paid" })
            ]);

            const result = {
                ...(registerInfo || {}),
                ...(profileInfo || {}),
                depositPaid: !!deposit
            };

            return result;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateProfile(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

            const { fullName, ...profile } = req;

            if (fullName) {
                await UserRegister.findByIdAndUpdate(
                    { _id: userId },
                    { $set: { fullName } },
                    { new: true, runValidators: true },
                );
            }

            if (Object.keys(profile).length > 0) {
                console.log("hello");
                await UserProfile.findOneAndUpdate(
                    { userId },
                    { $set: profile },
                    { new: true, runValidators: true, upsert: true },
                );
            }

            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async dashboard(req) {
        try {
            console.log("hit")
            const loginDetails = httpContext.get("loginDetails");

            console.log("loginDetails ", loginDetails)
            console.log("loginId", loginDetails.loginId)
            const filter = {
                userId: new mongoose.Types.ObjectId(loginDetails.loginId)
            }
            console.log("filter ", filter)

            const pipeline = [
                {
                    $match: filter
                },
                {
                    $lookup: {
                        from: "db_vsb_auctions",
                        localField: "auctionId",
                        foreignField: "_id",
                        as: "auctionDetails"
                    }
                },
                {
                    $unwind: "$auctionDetails"
                },
                {
                    $project: {
                        auctionId: 1,
                        auctionName: "$auctionDetails.title",
                        bidAmount: 1,
                        status: 1,
                        addedDate: "$auctionDetails.addedDate"
                    }
                }
            ]
            // const result = await Bid.aggregate(pipeline)
            // return result
            const myBids = await Bid.aggregate(pipeline);

            const auctionLoseCount = myBids.filter(bid => bid.status === 'LOST').length;
            const auctionWonCount = myBids.filter(bid => bid.status === 'WINNER').length;
            const auctionEnteredCount = myBids.length;

            console.log("myBids", myBids);
            console.log({
                auctionLoseCount,
                auctionWonCount,
                auctionEnteredCount
            });
               
            
            console.log("myBids", myBids)
            console.log("auctionWonCount", auctionWonCount)

            return { myBids, auctionWonCount, auctionLoseCount, auctionEnteredCount }
        } catch (error) {
            throw error
        }
    }
}

export default new profileRepository();
