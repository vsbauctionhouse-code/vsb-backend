import userFollowRepository from "./follow.repository.js";
import baseError from "../../../error/base.error.js";

class userFollowService{

    async followProductOrLot(req){
        try {
            await userFollowRepository.followProductOrLot(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getFollows(req){
        try {
            const follows = await userFollowRepository.getFollows(req);
            console.log( "follow" ,follows);
            return follows;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getFollowsWeb(req){
        try {
          const followWeb  = await userFollowRepository.getFollowsWeb(req)
          console.log("follow" , followWeb)
          return followWeb 
        } catch (error) {
           throw new baseError(500,error) 
        }
    }

    async followAuction(req){
        try {
            const follows = await userFollowRepository.followAuction(req);
            console.log(follows);
            return follows;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new userFollowService();