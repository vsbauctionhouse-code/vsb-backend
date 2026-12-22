import generalSettingRepository from "./generalSetting.repository.js";
import baseError from "../../../error/base.error.js";

class generalSettingService{

    async addGeneralSetting(req){
        try {
            const generalSetting = await generalSettingRepository.addGeneralSetting(req);
            return generalSetting;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getGeneralSetting(req){
        try {
            const generalSetting = await generalSettingRepository.getGeneralSetting(req);
            return generalSetting;
        } catch (error) {
            throw new baseError(500,error)
        }
    }

    async updateGeneralSetting(req){
        try {
            const update = await generalSettingRepository.updateGeneralSetting(req);
            return update;
        } catch (error) {
            throw new baseError(500,error)
        }
    }
}

export default new generalSettingService();