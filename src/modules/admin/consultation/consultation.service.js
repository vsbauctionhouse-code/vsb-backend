
import consultationRepository from "./consultation.repository.js";
import baseError from "../../../error/base.error.js";

class consultationService{

    async getAllConsultations(req){
        try {
            const userList = await consultationRepository.getAllConsultations(req);
            return userList;
        } catch (error) {
            throw new baseError(200,error);
        }
    }

    async singleConsultation(req){
        try {
            const userList = await consultationRepository.singleConsultation(req);
            return userList;
        } catch (error) {
            throw new baseError(200,error);
        }
    }

}

export default new  consultationService();