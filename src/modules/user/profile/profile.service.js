import profileRepository from "./profile.repository.js";
import baseError from '../../../error/base.error.js';

class profileService {

    async profileDetails() {
        try {
            const profile = await profileRepository.profileDetails();
            return profile;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateProfile(req) {
        try {
            const updateProfile = await profileRepository.updateProfile(req);
            return updateProfile;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async dashboard(req) {
        try {
            const dashboard = await profileRepository.dashboard(req);
            return dashboard;
        } catch (error) {
            throw error
        }
    }
}

export default new profileService();