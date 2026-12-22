import bidRepository from "./bid.repository.js";
import baseError from "../../../error/base.error.js";

class bidService {

    async addDeposit(req) {
        try {
            const addDeposit = await bidRepository.addDeposit(req);
            return addDeposit;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async addPayment(req) {
        try {
            const addPayment = await bidRepository.addPayment(req);
            return addPayment;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async paymentDetails(req) {
        try {
            const payment = await bidRepository.paymentDetails(req);
            console.log(payment)
            return payment;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updatePaymentStatus(req) {
        try {
            const update = await bidRepository.updatePaymentStatus(req);
            return update;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async productReservePrice(req) {
        try {
            const reservePrice = await bidRepository.productReservePrice(req);
            return reservePrice;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async lotReservePrice(req) {
        try {
            const reservePrice = await bidRepository.lotReservePrice(req);
            return reservePrice;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async productStepBid(req) {
        try {
            const stepBid = await bidRepository.productStepBid(req);
            return stepBid;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async lotStepBid(req) {
        try {
            const stepBid = await bidRepository.lotStepBid(req);
            return stepBid;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async highestbid(req) {
        try {
            const highestBid = await bidRepository.highestBid(req);
            console.log(highestBid)
            return highestBid;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async addBid(req) {
        try {
            const addBid = await bidRepository.addBid(req);
            return addBid;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async isDepositPaid(req) {
        try {
            const isDepositPaid = await bidRepository.isDepositPaid(req)
            return isDepositPaid;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getDepositAmount() {
        try {
            const depositAmount = await bidRepository.getDepositAmount();
            return depositAmount;
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async userBids(req) {
        try {
            const userBids = await bidRepository.userBids(req);
            console.log(userBids);
            return userBids;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async userBidsWeb(req){
        try {
            const userBids = await bidRepository.userBidsWeb(req);
            return userBids
        } catch (error) {
            throw new baseError(500 , error)
        }
    }

    async getAuctionIds(req) {
        try {
            const auctionIds = await bidRepository.getAuctionIds(req);
            return auctionIds;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async bidHistory(req) {
        try {
            const bidHistory = await bidRepository.bidHistory(req);
            return bidHistory;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async allBids(req) {
        try {
            const auctionIds = await bidRepository.getAuctionIds(req);

            const mergeData = [];
            for (let i = 0; i < auctionIds.length; i++) {
                const auctionId = auctionIds[i];
                const bid = await bidRepository.userBids({ auctionId, type: req.type });
                bid.finalResult.forEach(item => {
                    mergeData.push({
                        ...item,
                        photos: item.photos && item.photos[0] ? process.env.BASE_URL + item.photos[0] : null,
                        auctionId,
                    });
                });
            }

            const page = parseInt(req.page) || 1;
            const limit = parseInt(req.pageSize) || 10;
            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + limit;

            const paginatedData = mergeData.slice(startIndex, endIndex);

            return {
                data: paginatedData,
                pagination: {
                    total: mergeData.length,
                    page,
                    limit,
                    totalPages: Math.ceil(mergeData.length / limit),
                },
            };
        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new bidService();