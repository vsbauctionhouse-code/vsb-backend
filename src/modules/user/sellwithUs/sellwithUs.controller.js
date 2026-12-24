import sellwthUsService from "./sellwthUs.service.js";
import response from "../../../utils/response.js";
import UserSelling from "./sellwithUs.model.js";
import userSellingValidator, { mySellValidator } from "./sellwithUs.validator.js";
import { saveFile }
    from "../../../utils/fileHandler.js"
import { sendSellNotificationToAdmin } from "../../../utils/sendNotification.js";

export async function categoryList(req, resp) {
    try {
        const categories = await sellwthUsService.categoryList();
        return resp.status(200).json(
            response(200, "catgory list", categories)
        )
    } catch (error) {
        resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}


export async function addUserSelling(req, resp) {
    try {

        if (!req.files.photos) {
            return resp.status(400).json(
                response(400, "photos are required")
            );
        }

        const photos = await saveFile(req.files.photos, "userSelling");

        const payload = {
            ...req.body,
            photos: Array.isArray(photos) ? photos : [photos]
        };

        const { value, error } = userSellingValidator.validate(payload, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            );
        }

        value.userId = req.userId;

        const userData = await sellwthUsService.addUserSelling(value);

        const populatedListing = await UserSelling.findById(userData._id)
            .populate("categoryId", "categoryName")
            .populate("userId", "fullName email")
            .select("listingPeriod")
            .lean();
            
        await sendSellNotificationToAdmin(populatedListing);

        return resp.status(201).json(
            response(201, "added successfully")
        );

    } catch (error) {
        console.error("ADD USER SELLING ERROR:", error);
        throw (error);

    }
}

export async function getSubCategory(req, resp) {
    try {
        const subCategories = await sellwthUsService.getSubCategory(req.query);
        return resp.status(200).json(
            response(200, "sub-catgory list", subCategories)
        )
    } catch (error) {
        resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function privateSelling(req, resp) {
    try {

        if (!req.files.photos) {
            return resp.status(400).json(
                response(400, "photos are required")
            );
        }

        const photos = await saveFile(req.files.photos, "userSelling");

        const payload = {
            ...req.body,
            photos: Array.isArray(photos) ? photos : [photos]
        };

        const { value, error } = userSellingValidator.validate(payload, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            );
        }

        value.userId = req.userId;

        const userData = await sellwthUsService.privateSelling(value);

        const populatedListing = await UserSelling.findById(userData._id)
            .populate("categoryId", "categoryName")
            .populate("userId", "fullName email")
            .select("listingPeriod")
            .lean();
            
        await sendSellNotificationToAdmin(populatedListing);

        return resp.status(201).json(
            response(201, "added successfully")
        );

    } catch (error) {
        console.error("ADD USER SELLING ERROR:", error);
        throw (error);

    }
}

function getSellStatus(item) {
    if (item.requestStatus === "Rejected") return "Rejected";
    if (item.isListed) return "Listed";
    return item.requestStatus || "Submitted";
}

export async function mySellList(req, resp) {
    try {
        const { value, error } = mySellValidator.validate(req.query, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            );
        }

        const list = await sellwthUsService.mySellList(value);

        const formattedResponse = {
            ...list,
            data: list.data.map((item) => ({
                _id: item._id,
                categoryName: item.categoryId?.categoryName || "",
                sellType: item.sellType === "Private" ? "Private Sale" : "Sell with Us",
                status: getSellStatus(item),
                adminMessage: item.adminMessage || "",
                description: item.description || "",
                country: item.country || "",
                acquiredFrom: item.acquiredFrom || "",
                listingPeriod: item.listingPeriod || "",
                photos: (item.photos || []).map((photo) => `${process.env.BASE_URL}${photo}`),
                addedDate: item.addedData || item._id.getTimestamp()
            }))
        };

        return resp.status(200).json(
            response(200, "my sell list", formattedResponse)
        );
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}
