import categoryService from "./category.service.js";
import response from "../../../utils/response.js";
const BASE_URL = process.env.BASE_URL;

export async function getCategory(req, resp) {
    try {
        const { data, totalPages } = await categoryService.getCategory(req.query);

        const formattedResponse = data.map((c) => {
            return {
                ...c,
                categoryLogo: BASE_URL + c.categoryLogo
            }
        })

        return resp.status(200).json(
            response(200, "list of categories", {
                data: formattedResponse,
                totalPages
            })
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function getSubCategory(req, resp) {
    try {
        if (!req.query.categoryId) {
            return resp.status(400).json(
                response(400, "categoryId is required")
            )
        }
        const subCategories = await categoryService.getSubCategory(req.query);
        console.log("sub", subCategories)
        const formattedResponse = subCategories.map((c) => {
            return {
                ...c,
                subCategoryLogo: BASE_URL + c.subCategoryLogo
            }
        })
        return resp.status(200).json(
            response(200, "list of subCategories", formattedResponse)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Serevr Error")
        )
    }
}

export async function getProducts(req, resp) {
    try {
        const products = await categoryService.getProducts(req.query);

        // helper to format photos
        const formatPhotos = (list) => {
            return list.map((p) => ({
                ...p,
                productPhotos: Array.isArray(p.productPhotos)
                    ? p.productPhotos.map((img) => BASE_URL + img)
                    : []
            }));
        };

        const formattedResponse = {
            auction: formatPhotos(products.auction || []),
            buyNow: formatPhotos(products.buyNow || []),
            others: formatPhotos(products.others || [])
        };

        console.log("formattedResponse", formattedResponse);

        return resp.status(200).json(
            response(200, "list of products", formattedResponse)
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}