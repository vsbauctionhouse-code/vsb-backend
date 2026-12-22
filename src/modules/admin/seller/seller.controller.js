import sellerService from "./seller.service.js";
import { sellerValidator, sellerStatusValidator ,updateValidator} from "./seller.validator.js";
import response from "../../../utils/response.js";
import { saveFile } from "../../../utils/fileHandler.js";

export async function addSeller(req, resp) {
    try {
        const { value, error } = sellerValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }

        let sellerPhoto = null;

        if (req.files && req.files.sellerPhoto) {
            sellerPhoto = await saveFile(req.files.sellerPhoto, "seller");
        }
        const payload = {
            ...value,
            sellerPhoto,
        };
        const addSeller = await sellerService.addSeller(payload);

        return resp.status(201).json(response(201, "seller added sucessfully"));

    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}



export async function getAllSeller(req, resp) {
    try {
        const sellers = await sellerService.getAllSeller(req.query);

        const BASE_URL = process.env.BASE_URL;

        const formattedSellers = sellers.map((seller) => ({
            ...seller,
            sellerPhoto: seller.sellerPhoto
                ? `${BASE_URL}${seller.sellerPhoto}`
                : null,
        }));

        return resp.status(200).json(response(200, "list of sellers", formattedSellers));

    } catch (error) {
        return resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}



export async function updateSellerStatus(req, resp) {
    try {
        const { value, error } = sellerStatusValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }
        console.log(value)
        const updateStatus = await sellerService.updateSellerStatus(value);

        return resp.status(200).json(response(200, "status updated successfully"));
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}



export async function updateSeller(req,resp){
    try {
        const {value,error} = updateValidator.validate(req.body,{
            abortEarly:false,
            stripUnknown:true
        });

        if(error){
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }
        let payload = {
            ...value
        }

        if(req.files && req.files.sellerPhoto){
            payload.sellerPhoto = await saveFile(req.files.sellerPhoto , "seller");
        }

        const updateSeller = await sellerService.updateSeller(payload);
        return resp.status(200).json(response(200, "seller updated successfully"));
    } catch (error) {
        resp.status(500).json(response(500,error.message || "Internal Server Error"));
    }
}


export async function deleteSeller(req,resp){
    try {
        if(!req.body?.sellerId){
            return resp.status(400).json(
                response(400,"sellerId is required")
            )
        }

        const deleteSeller = await sellerService.deleteSeller(req.body);
        return resp.status(200).json(
            response(200,"Deleted SuccessFully")
        )
    } catch (error) {
        resp.status(500).json(response(500,error.message || "Internal Server Error"));
    }
}