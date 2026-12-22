
import restorationRepository from "./restoration.repository.js";
import baseError from "../../../error/base.error.js";

class restorationService{

    async addRestoration(req){
        try {
            const addRestoration = await restorationRepository.addRestoration(req);
            return addRestoration;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async editRestoration(req){
        try {
            const editRestoration = await restorationRepository.editRestoration(req);
            return editRestoration;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

}

export default new restorationService();