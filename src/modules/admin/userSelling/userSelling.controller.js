import userSellingService from "./userSelling.service.js";
import response from "../../../utils/response.js";
import { requestStatusValidator } from "./userSelling.validator.js";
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

export async function updateRequestStatus(req, resp) {
    try {
        const { value, error } = requestStatusValidator.validate(req.body || {}, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(
                response(400, error.details[0].message, error.details)
            );
        }

        const updated = await userSellingService.updateRequestStatus(value);

        if (!updated) {
            return resp.status(404).json(
                response(404, "sell request not found")
            );
        }

        return resp.status(200).json(
            response(200, `request ${value.status.toLowerCase()} successfully`)
        );
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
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