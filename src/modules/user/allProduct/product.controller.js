import productService from "./product.service.js";
import response from "../../../utils/response.js";

const BASE_URL = process.env.BASE_URL;

// export async function productList(req, resp) {
//     try {
//         const products = await productService.productList(req.query);
//         const addBaseUrl = (products) =>
//             products.map((p) => ({
//                 ...p,
//                 productPhoto: Array.isArray(p.productPhoto)
//                     ? p.productPhoto.map((img) => BASE_URL + img)
//                     : p.productPhoto
//                         ? BASE_URL + p.productPhoto
//                         : null
//             }));

//         const formattedData = {
//             auction: addBaseUrl(products.auction),
//             buyNow: addBaseUrl(products.buyNow)
//         };

//         return resp.status(200).json(
//             response(200, "Product list fetched successfully",formattedData )
//         );

//     } catch (error) {
//         return resp.status(500).json(
//             response(500, error.message || "Internal Server Error")
//         );
//     }
// }

export async function productList(req, resp) {
    try {
        const products = await productService.productList(req.query);

        const addBaseUrl = (products) =>
            products.map((p) => ({
                ...p,
                productPhoto: Array.isArray(p.productPhoto)
                    ? p.productPhoto.map((img) => BASE_URL + img)
                    : p.productPhoto
                        ? BASE_URL + p.productPhoto
                        : null
            }));

        const formattedData = {
            totalPage:products.totalPage,
            auction: addBaseUrl(products.auction),
            buyNow: addBaseUrl(products.buyNow),
        };


        return resp.status(200).json(
            response(
                200,
                "Product list fetched successfully",
                formattedData
            )
        );

    } catch (error) {
        return resp.status(500).json(
            response(
                500,
                error.message || "Internal Server Error"
            )
        );
    }
}