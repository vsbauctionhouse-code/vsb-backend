import lotService from "./lot.service.js";
import { lotValidator, statusValidator, updateLotValidator } from "./lot.validator.js";
import response from "../../../utils/response.js";
import { saveFile } from "../../../utils/fileHandler.js";
const BASE_URL = process.env.BASE_URL;
import parseArrayField from "../../../utils/arrayparse.js";
import checkProductUsage from "../../../utils/checkProductUsage.js";


export async function addLot(req, resp) {                                       //adding lots
    try {

        req.body.productIds = parseArrayField(req.body.productIds);
        const { value, error } = lotValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error || !value) {
            return resp
                .status(400)
                .json(response(400, error.details[0]?.message));
        }

        if (!req.files || !req.files.lotImage) {
            resp.status(400).json(response(400, "lotImage is required"));
        }
        //check for products already exist
        const messages = await checkProductUsage(value.productIds);
        console.log("message", messages);
        if (messages.length > 0) {
            return resp.status(400).json(
                response(400, messages)
            );
        }

        const lotImage = await saveFile(req.files.lotImage, "lots");
        const payload = {
            lotImage,
            ...value
        }
        const addLot = await lotService.addLot(payload);
        return resp.status(201).json(response(201, "lot is added successfully"));
    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}



export async function getLots(req, resp) {                                          //get all lots
    try {
        const getLots = await lotService.getLots(req.query);

        const formattedLots = getLots.lots.map(lot => ({
            ...lot,
            lotImage: `${BASE_URL}${lot.lotImage}`,
            totalProducts: lot.productIds.length
        }));

        const lots = {
            lots: formattedLots,
            totalPages: getLots.totalPages
        }
        return resp.status(200).json(response(200, "list of lots", lots));
    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}



export async function updateLotStatus(req, resp) {                                         //update lot Status
    try {
        if (!req.query.id) {
            return resp.status(400).json(response(400, "req.query is required"));
        }

        const { value, error } = statusValidator.validate(req.query, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }
        const updateStatus = await lotService.updateLotStatus(value);
        return resp
            .status(200)
            .json(response(200, "lot status updated successfully"));

    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}


export async function lotDetails(req, resp) {
    try {
        const lotDetails = await lotService.lotDetails(req.query);
        const formattedResponse = {
            ...lotDetails,
            lotImage: `${BASE_URL}${lotDetails.lotImage}`,
            product: lotDetails.product.map((prod) => ({
                ...prod,
                productPhotos: prod.productPhotos.map(
                    (img) => `${BASE_URL}${img}`
                ),
            })),
        };
        return resp.status(200).json(response(200, "lot details", formattedResponse));
    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}

export async function lotList(req, resp) {
    try {
        const lotList = await lotService.lotList(req.query);
        return resp.status(200).json(response(200, "lot list", { lotList }));
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function updateLot(req, resp) {
    try {
        req.body.productIds = parseArrayField(req.body.productIds);
        const { value, error } = updateLotValidator.validate(req.body, {
            abortEarly: true,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }
        //check for products already exist
        const messages = await checkProductUsage(value.productIds, { excludeLotId: value.id });
        console.log("message", messages);
        if (messages.length > 0) {
            return resp.status(400).json(
                response(400, messages)
            );
        }
        const updateLot = await lotService.updateLot(value);
        return resp.status(200).json(response(200, "lot updated successfully"));
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function deleteLot(req, resp) {
    try {
        if (!req.body?.lotId) {
            return resp.status(400).json(
                response(400, "lotId is required")
            )
        }
        await lotService.deleteLot(req.body);
        return resp.status(200).json(
            response(200, "Deleted Successfully")
        )
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}