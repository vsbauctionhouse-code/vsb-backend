
import restorationService from "./restoration.service.js";
import response from "../../../utils/response.js";
import BaseError from "../../../error/base.error.js";
const BASE_URL = process.env.BASE_URL;

export async function getAllRestorations(req, resp) {
    try {
        const restorations =
            await restorationService.getAllRestorations(req.query);

        restorations.data = await restorations.data.map((a) => ({

            ...a,
            categoryId: a.categoryId?._id || null,
            categoryName: a.categoryId?.categoryName || null,

            categoryLogo: a.categoryId?.categoryLogo
                ? `${BASE_URL}${a.categoryId.categoryLogo}`
                : null,

            uploadPhotos:
                a.uploadPhotos?.map(
                    (photo) => `${BASE_URL}${photo}`
                ) || []
        }));

        // restorations.totalPage

        return resp.status(200).json(
            response(
                200,
                "restoration details",
                restorations
            )
        );
    } catch (error) {
        console.log(error);

        return resp.status(500).json(
            response(
                500,
                error.message || "Internal Server Error"
            )
        );
    }
}

export async function singleRestoration(req, resp) {
    try {
        const restoration = await restorationService.singleRestoration(req.query);
        const formattedResponse = {
            ...restoration,
            details: restoration.details.map((a) => {
                return {
                    ...a,
                    uploadPhotos: a.uploadPhotos
                        ? `${BASE_URL}${a.uploadPhotos}`
                        : null
                };
            })
        }
        resp.status(200).json(
            response(200, "restoration details", formattedResponse)
        )
    } catch (error) {
        console.log(error)
        resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}
