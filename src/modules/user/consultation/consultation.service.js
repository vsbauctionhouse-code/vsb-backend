
import consultationRepository from "./consultation.repository.js";
import baseError from "../../../error/base.error.js";

class consultationService{

    async addConsultation(req){
        try {
            const addConsultation = await consultationRepository.addConsultation(req);
            return addConsultation;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async editConsultation(req){
        try {
            const editConsultation = await consultationRepository.editConsultation(req);
            return editConsultation;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

}

export default new consultationService();