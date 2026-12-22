import addressRepository from "./address.repository.js";
import baseError from "../../../error/base.error.js";

class addressServcie{

    async addAddress(req){
        try {
            const addAddress = await addressRepository.addAddress(req);
            return addAddress;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getAddress(req){
        try {
            const address = await addressRepository.getAddress(req);
            return address;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async editAddress(req){
        try {
            const editAddress = await addressRepository.editAddress(req);
            return editAddress;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async deleteAddress(req){
        try {
            const deleteAddress = await addressRepository.deleteAddress(req);
            return deleteAddress;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new addressServcie();