import userSellingService from "./userSelling.service.js";
import response from "../../../utils/response.js";
const BASE_URL = process.env.BASE_URL;

export async function userSellingList(req, resp) {
    try {
        const sellingList = await userSellingService.userSellingList(req.query);

        const formattedResponse = {
            ...sellingList,
            data: sellingList.data.map((value) => ({
                ...value,
                photos: (value.photos || []).map((p) => `${BASE_URL}${p}`),
            })),

            pagination: sellingList.pagination,
        }; resp.status(200).json(
            response(200, "list of user selling products", formattedResponse)
        )
    } catch (error) {
        console.log(error)
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function markListed(req,resp){
    try {
        const mark = await userSellingService.markListed(req.query);
        return resp.status(200).json(
            response(200,"listed sucessfully")
        )
    } catch (error) {
       return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        ) 
    }
}

export async function deleteUserSelling(req,resp){
    try {

        if(!req.body?.id){
            resp.status(400).json(
                response(400,"id is required")
            )
        }

        const deleteRequest = await userSellingService.deleteUserSelling(req.body);
        return resp.status(200).json(
            response(200,"Deleted Successfully")
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        ) 
    }
}


export async function privateSellingList(req, resp) {
    try {
        const sellingList = await userSellingService.privateSellingList(req.query);

        const formattedResponse = {
            ...sellingList,
            data: sellingList.data.map((value) => ({
                ...value,
                photos: (value.photos || []).map((p) => `${BASE_URL}${p}`),
            })),

            pagination: sellingList.pagination,
        }; resp.status(200).json(
            response(200, "list of user selling products", formattedResponse)
        )
    } catch (error) {
        console.log(error)
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function deletePrivateSelling(req,resp){
    try {

        if(!req.body?.id){
            resp.status(400).json(
                response(400,"id is required")
            )
        }

        const deleteRequest = await userSellingService.deletePrivateSelling(req.query);
        return resp.status(200).json(
            response(200,"Deleted Successfully")
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        ) 
    }
}