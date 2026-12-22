import auctionService from "./auction.service.js";
import { auctionTypeValidator } from "./auction.validator.js";
import response from "../../../utils/response.js";
const BASE_URL = process.env.BASE_URL;


export async function auctionList(req, resp) {
    try {

        if (!req.query) {
            return resp.status(400).json(response(400, "req.query is missing"));
        }
        const { value, error } = auctionTypeValidator.validate(req.query, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }

        const auctions = await auctionService.auctionList(value);
        const formattedResponse = auctions.map((a) => {
            return {
                ...a,
                auctionImage: BASE_URL + a.auctionImage
            }
        })

        resp.status(200).json(response(200, "list of auctions", formattedResponse));
    } catch (error) {
        return resp.status(200).json(response(500, error || "Internal Server Error"))
    }
}


export async function auctionProducts(req, resp) {
    try {
        const auction = await auctionService.auctionProducts(req.query);
        console.log(auction);
        const Products = auction.products.map((product) => ({
            ...product,
            productPhotos: (product.productPhotos || []).map(
                (img) => `${BASE_URL}${img}`
            ),
        }));
        return resp.status(200).json(response(200, "list of auction products", { Products }));
    } catch (error) {
        return resp.status(200).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function auctionProductsWeb(req, resp) {
    try {
        const auction = await auctionService.auctionProductsWeb(req.query);

        // const global = auction.auction.map((a)=>({
        //             ...a,
        //             auctionImage:`${BASE_URL}${a.auctionImage}`
        //         }))

        const global = auction.auction
            .map((a) => ({
                ...a,
                auctionImage: a.auctionImage ? `${BASE_URL}${a.auctionImage}` : null
            }))[0] || null;

        const products = auction.products.map((product) => {
            const { streamURL, auctionImage, ...rest } = product;

            return {
                ...rest,

                productPhotos: product.productPhotos[0]
                    ? `${BASE_URL}${product.productPhotos[0]}`
                    : null


            };
        });

        return resp.status(200).json(
            response(200, "list of auction products", {
                products,
                global
            })
        );

    } catch (error) {
        return resp.status(200).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}



export async function auctionLots(req, resp) {
    try {
        const auction = await auctionService.auctionLots(req.query);
        console.log(auction)
        const Lots = auction.lots.map((lot) => ({
            ...lot,
            lotImage: `${BASE_URL}${lot.lotImage}`
        }));
        return resp.status(200).json(response(200, "list of auction lots", { Lots }));
    } catch (error) {
        return resp.status(200).json(response(500, error.message || "Internal Server Error"));
    }
}


export async function productDetail(req, resp) {
    try {
        const productDetail = await auctionService.productDetails(req.query);
        const formattedResponse = {
            ...productDetail,

            sellerInfo: productDetail.sellerId
                ? {
                    ...productDetail.sellerId,
                    sellerPhoto: productDetail.sellerId.sellerPhoto
                        ? `${BASE_URL}${productDetail.sellerId.sellerPhoto}`
                        : null
                }
                : null,

            productPhotos: (productDetail.productPhotos || []).map(
                img => `${BASE_URL}${img}`
            ),

            sellerId: undefined
        };
        return resp.status(200).json(response(200, "product details", formattedResponse));
    } catch (error) {
        return resp.status(200).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function productDetailWeb(req, resp) {
    try {



        const productDetail = await auctionService.productDetailsWeb(req.query);
        const formattedProductDetails = {
            ...productDetail.productDetails,

            sellerId: productDetail.productDetails?.sellerId
                ? {
                    ...productDetail.productDetails.sellerId,
                    sellerPhoto: productDetail.productDetails.sellerId.sellerPhoto
                        ? `${BASE_URL}${productDetail.productDetails.sellerId.sellerPhoto}`
                        : null
                }
                : null,
            productPhotos: (productDetail.productDetails?.productPhotos || []).map(
                img => `${BASE_URL}${img}`
            )



        };

        const formattedResponse = {

            productDetails: formattedProductDetails,
            auctionDetails: productDetail.auctionDetails

        };

        return resp.status(200).json(
            response(200, "product details", formattedResponse)
        );

    } catch (error) {

        return resp.status(200).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function lotDetails(req, resp) {
    try {
        const lotDetails = await auctionService.lotDetails(req.query);
        resp.status(200).json(response(200, "lot details", lotDetails));
    } catch (error) {
        return resp.status(200).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function webLotDetails(req, resp) {
    try {
        const lotDetails = await auctionService.webLotDetails(req.query)
        const formattedProductDetails = {
            ...lotDetails.productDetails,

            productIds: lotDetails.productDetails.productIds?.map(product => ({
                ...product,
                productPhotos: product.productPhotos[0]
                    ? `${BASE_URL}${product.productPhotos[0]}`
                    : null
            }))


        };
        console.log("lotDetails", lotDetails.productDetails.productIds?.productPhotos || [])

        const formattedResponse = {

            productDetails: formattedProductDetails,
            auctionDetails: lotDetails.auctionDetails

        };

        return resp.status(200).json(
            response(200, "product details", formattedResponse)
        );


    } catch (error) {
        throw error
    }
}

export async function auctionLotsWeb(req, resp) {
    try {
        const auction = await auctionService.auctionLotsWeb(req.query);


        const global = auction.auction
            .map((a) => ({
                ...a,
                auctionImage: a.auctionImage ? `${BASE_URL}${a.auctionImage}` : null
            }))[0] || null;

        const lots = auction.lots.map((product) => {
            const { streamURL, auctionImage, ...rest } = product;
            console.log("lotImage", lotImage)

            return {
                ...rest,

                lotImage: product.lotImage ? `${BASE_URL}${product.lotImage}` : null


            };
        });


        return resp.status(200).json(
            response(200, "list of auction products", {
                lots,
                global
            })
        );

    } catch (error) {
        return resp.status(200).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}