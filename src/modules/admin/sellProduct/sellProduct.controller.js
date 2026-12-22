import sellProductService from "./sellProduct.service.js";
import response from "../../../utils/response.js";
import arrayParse from "../../../utils/arrayparse.js";
import { sellProductValidator, deleteValidator } from "./sellProduct.validator.js";
const BASE_URL = process.env.BASE_URL;
import checkProductUsage from "../../../utils/checkProductUsage.js";

export async function addSellProduct(req, resp) {
    try {
        req.body.productIds = arrayParse(req.body.productIds);
        const { value, error } = sellProductValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            )
        }

        //check for products already exist
        const messages = await checkProductUsage(value.productIds);
        console.log("message", messages);
        if (messages.length > 0) {
            return resp.status(400).json(
                response(400, messages)
            );
        }
        const addSellProduct = await sellProductService.addSellProduct(value);
        return resp.status(201).json(
            response(201, "products added successfully")
        )
    } catch (error) {
        console.log(error)
        return resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}


export async function getSellProducts(req, resp) {
    try {
        const sellProducts = await sellProductService.getSellProducts(req.query);

        const formattedResponse = {
            data: sellProducts?.data?.map((item) => {
                const product = item.productId || {};

                return {
                    _id: item._id,
                    isActive: item.isActive,

                    productId: product._id || null,
                    productName: product.productName || null,

                    categoryName: product?.categoryId?.categoryName || null,

                    sellPrice: product?.sellPrice || null,

                    productPhotos: (product.productPhotos || []).map(
                        (p) => `${BASE_URL}${p}`
                    ),
                };
            }) || [],

            //include pagination
            pagination: sellProducts.pagination,
        };

        return resp.status(200).json(response(200, "list of selling Products", formattedResponse));
    } catch (error) {
        console.log(error);
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function updateSellProducts(req, resp) {
    try {
        req.body.productIds = arrayParse(req.body.productIds);
        const { value, error } = sellProductValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            )
        }
        //check for products already exist
        const messages = await checkProductUsage(value.productIds, {
            skipBuyNowCheck: true
        });
        console.log("message", messages);
        if (messages.length > 0) {
            return resp.status(400).json(
                response(400, messages)
            );
        }
        console.log(value);
        const updateProducts = await sellProductService.updateSellProducts(value.productIds);
        return resp.status(201).json(
            response(201, "products updated successfully")
        )
    } catch (error) {
        console.log(error);
        return resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}

export async function deleteSellProducts(req, resp) {
    try {
        const { value, error } = deleteValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });
        if (error) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            )
        }
        console.log(value)
        const deleteSellProducts = await sellProductService.deleteSellProducts(value);
        return resp.status(201).json(
            response(201, "deleted successfully")
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}

export async function productOrder(req, resp) {
    try {
        const orders = await sellProductService.productOrder(req.query);
        return resp.status(200).json(
            response(200, "orders list", orders)
        )
    } catch (error) {
        console.log("error", error)
        return resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}

export async function orderDetail(req, resp) {
    try {
        const details = await sellProductService.orderDetail(req.query);
        const formattedResponse = {
            ...details,

            productId: (details.productId || []).map((p) => ({
                ...p,
                productPhotos: (p.productPhotos || []).map(
                    (img) => BASE_URL + img
                ),
            })),

            userId: {
                ...details.userId,
                profilePhoto: details.userId?.profilePhoto
                    ? BASE_URL + details.userId.profilePhoto
                    : null
            }
        };
        console.log(details)
        return resp.status(200).json(
            response(200, "order details", formattedResponse)
        )
    } catch (error) {
        console.log(error)
        return resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}