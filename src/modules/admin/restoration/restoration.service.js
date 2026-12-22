
import restorationRepository from "./restoration.repository.js";
import baseError from "../../../error/base.error.js";

class restorationService{

    async getAllRestorations(req){
        try {
            const userList = await restorationRepository.getAllRestorations(req);
            return userList;
        } catch (error) {
            throw new baseError(200,error);
        }
    }

    async singleRestoration(req){
        try {
            const userList = await restorationRepository.singleRestoration(req);
            return userList;
        } catch (error) {
            throw new baseError(200,error);
        }
    }

}

export default new  restorationService();