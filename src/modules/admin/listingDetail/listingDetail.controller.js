import listingDetailService from "./listingDetail.service.js";
import response from "../../../utils/response.js";
import { ListDetailValidator } from "./listingDetail.validator.js";

export async function addListingDetails(req, resp) {
    try {
        const { error, value } = ListDetailValidator.validate(req.body);

        if (error) {
            return resp.status(400).json(
                response(400, error.details[0].message)
            );
        }
        const result = await listingDetailService.addListingDetails(value);
        if (!result) {
            return resp.status(400).json(
                response(400, "Failed to add listing details")
            );
        }
        return resp.status(200).json(
            response(200, "Listing details added successfully")
        );

    } catch (error) {
        console.error("Add Listing Details Error:", error);

        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function getListingDetails(req,resp){
    try {
        const data = await listingDetailService.getListingDetails(req);
        return resp.status(200).json(
            response(200,"listing details",data)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function updateListingDetails(req,resp){
    try {
        await listingDetailService.updateListingDetails(req.body);
        return resp.status(200).json(
            response(200,"Updated Successfully")
        )
    } catch (error) {
        console.log(error)
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}