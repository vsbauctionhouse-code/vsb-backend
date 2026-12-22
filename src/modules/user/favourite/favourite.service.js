import favouriteRepository from "./favourite.repository.js";
import baseError from "../../../error/base.error.js";

class favouriteService {
    async addFavourite(req) {
        try {
            const addFavourite = await favouriteRepository.addFavourite(req);
            return addFavourite;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async deleteFavourite(req) {
        try {
            const deleteFavourite = await favouriteRepository.deleteFavourite(req);
            return deleteFavourite;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async userFavourites() {
        try {

            const userFavourites = await favouriteRepository.userFavourites();
            return userFavourites;

        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new favouriteService();
