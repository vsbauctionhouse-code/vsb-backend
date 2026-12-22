import favouriteService from "./favourite.service.js";
import response from "../../../utils/response.js";
const BASE_URl = process.env.BASE_URL;

export async function addFavourite(req, resp) {
    try {
        if (!req.body.productId) {
            return resp.status(400).json(
                response(400, "productId is required")
            )
        }
        const addFavourite = await favouriteService.addFavourite(req.body);
        return resp.status(201).json(
            response(201, "favourite added successfully")
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function deleteFavourite(req, resp) {
    try {

        if (!req.body.productId) {
            return resp.status(400).json(
                response(400, "productId is required")
            );
        }
        await favouriteService.deleteFavourite(req.body);

        return resp.status(200).json(
            response(200, "favourite removed successfully")
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}


export async function userFavourites(req, resp) {
    try {

        const userFavourites = await favouriteService.userFavourites();
        const formattedResponse = userFavourites.map((p)=>{
            return{
                ...p,
                productId:{
                    ...p.productId,
                    productPhotos:p.productId.productPhotos.map((img)=>BASE_URl+img)
                }
            }
        })
        return resp.status(200).json(
            response(200, "list of favourites", formattedResponse)
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}