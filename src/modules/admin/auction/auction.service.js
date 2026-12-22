import { auctionRepository } from "./auction.repository.js";
import baseError from "../../../error/base.error.js";

class AuctionService {
  async addAuction(data) {
    try {
      const addAuction = await auctionRepository.addAuction(data);
      return addAuction;
    } catch (error) {
      throw error;
    }
  }

  // async getAllAuction(req) {
  //   try {
  //     const auctions = await auctionRepository.getAllAuction(req)
  //     const now = new Date();

  //     const allAuction = auctions.auction.map((a) => {
  //       const startDate = new Date(a.startDate);
  //       const endDate = new Date(a.endDate);

  //       let status = "upcoming";
  //       if (now < startDate) {
  //         status = "upcoming";
  //       } else if (now >= startDate && now <= endDate) {
  //         status = "live";
  //       } else if (now > endDate) {
  //         status = "past";
  //       }

  //       return {
  //         ...a,
  //         status,
  //       };
  //     });

  //     return {
  //       allAuction,
  //       totalPages: auctions.totalPages
  //     }
  //   } catch (error) {
  //     throw error;
  //   }
  // }
  async getAllAuction(req) {
    try {
      const auctions = await auctionRepository.getAllAuction(req);

      const now = new Date();

      const allAuction = auctions.auction.map((a) => {
        const startDate = new Date(a.startDate);
        const endDate = new Date(a.endDate);

        let status = "upcoming";

        if (now < startDate) {
          status = "upcoming";
        } else if (now >= startDate && now <= endDate) {
          status = "live";
        } else if (now > endDate) {
          status = "past";
        }

        return {
          ...a,
          status,
        };
      });

      return {
        allAuction,
        totalPages: auctions.totalPages
      };

    } catch (error) {
      throw error;
    }
  }

  async auctionDetails(req) {
    try {
      const auction = await auctionRepository.auctionDetails(req);
      return auction;
    } catch (error) {
      throw new baseError(500, error)
    }
  }

  async updateAuction(req) {
    try {
      const updateAuction = await auctionRepository.updateAuction(req);
      return updateAuction;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async updateAuctionStatus(req) {
    try {
      const update = await auctionRepository.updateAuctionStatus(req);
      return update;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async checkLotUsageInAuction(lotIds = [],{ excludeAuctionId } = {}) {
    try {
      const messages = await auctionRepository.checkLotUsageInAuction(lotIds = [],{ excludeAuctionId } = {});
      return messages.join("\n");
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async deleteAuction(req){
    try {
      console.log("hii2")
      const deleteAuction = await auctionRepository.deleteAuction(req);
      return deleteAuction;
    } catch (error) {
      throw new baseError(500, error);
    }
  }
}



export const auctionService = new AuctionService();
