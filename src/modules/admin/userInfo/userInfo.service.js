import userInfoRepository from "./userInfo.repository.js";
import baseError from "../../../error/base.error.js";
import { dateFormatter } from "../../../utils/dateFormatter.js";

class userInfoService{

    async userList(req){
        try {
            const userList = await userInfoRepository.userList(req);
            return userList;
        } catch (error) {
            throw new baseError(200,error);
        }
    }

    async userDetails(req){
        try {
            const details = await userInfoRepository.userDetails(req);
            return details;
        } catch (error) {
            console.log(error);
            throw new baseError(200,error);
        }
    }

    async userStatus(req){
        try {
            const update = await userInfoRepository.userStatus(req);
            return update;
        } catch (error) {
            throw new baseError(200,error);
        }
    }

    async paymentHistory(req){
            try {
                const paymentHistory = await userInfoRepository.paymentHistory(req);
                const history = paymentHistory.data.map((a)=>{
                    return{
                        ...a,
                        addedDate: dateFormatter(a.addedDate),
                        modifiedDate : dateFormatter(a.modifiedDate)
                    }
                })
                return {
                    ...paymentHistory,
                    data: history
                };
                // return paymentHistory
            } catch (error) {
                throw error
            }
        }
}

export default new  userInfoService();