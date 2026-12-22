import filterService from "./filter.service.js";
import response from "../../../utils/response.js";
import { auctionFilterValidator, filterValidator } from "./filter.validator.js";
const BASE_URL = process.env.BASE_URL;
import parseArrayField from "../../../utils/arrayparse.js";
import parseArrayFieldLoose from "../../../utils/arrayparseloose.js";

export async function filterProducts(req, resp) {
    try {
         const parsedQuery = {
            ...req.query,
            categoryId: parseArrayFieldLoose(req.query.categoryId),
            subCategoryId: parseArrayField(req.query.subCategoryId),
            type: parseArrayField(req.query.type)
        };
        console.log("parsed" , parsedQuery)
        const { value, error } = filterValidator.validate(parsedQuery, {
            abortEarly: false,
            stripUnknown: true
        });
        if (error) {
            return resp.status(400).json(
                response(400, error.details[0].message)
            )
        }
        const result  = await filterService.filterProducts(value);
        result.data.map((item)=>{
            item.productPhotos=item.productPhotos.map((img) => BASE_URL + img)
        })
        return resp.status(200).json(
            response(200, "filtered Products", result )
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function filterAuctionProducts(req, resp) {
    try {

        const parsedQuery = {
            ...req.query,
            categoryId: parseArrayField(req.query.categoryId),
            subCategoryId: parseArrayField(req.query.subCategoryId),
        };
console.log(req.query)
        const { value, error } = auctionFilterValidator.validate(parsedQuery, {
            abortEarly: false,
            stripUnknown: true
        });
        if (error) {
            return resp.status(400).json(
                response(400,error.details[0].message)
            )
        }
        console.log(value, "value");
        // const products = await filterService.filterAuctionProducts(value);
        const result = await filterService.filterAuctionProducts(value)
         result.data.map((item)=>{
            item.productPhotos=item.productPhotos.map((img) => BASE_URL + img)
        })
        
       
        resp.status(200).json(
            response(200, "filtered Products", result)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function filterCategoryOrSubCategoryProduct(req, resp) {
    try {
        const parsedQuery = {
            ...req.query,
            categoryId: parseArrayField(req.query.categoryId),
            subCategoryId: parseArrayField(req.query.subCategoryId),
            type: parseArrayField(req.query.type)
        };

        console.log(parsedQuery.categoryId, "parsed categoryId");

        const { value, error } = filterValidator.validate(parsedQuery, {
            abortEarly: false,
            stripUnknown: true
        });

        console.log(value, "validated value");

        if (error) {
            return resp.status(400).json(
                response(400, error.details[0]?.message)
            );
        }

        const products = await filterService.filterCategoryOrSubCategoryProduct(value);

        const formattedResponse = {
            auction:products.auction.map((p)=>{
                return{
                    ...p,
                    productPhotos:p.productPhotos.map((img)=>BASE_URL+img)
                }
            }),
            buyNow:products.buyNow.map((p)=>{
                return{
                    ...p,
                    productPhotos:p.productPhotos.map((img)=>BASE_URL+img)
                }
            }),
            other:products.other.map((p)=>{
                return{
                    ...p,
                    productPhotos:p.productPhotos.map((img)=>BASE_URL+img)
                }
            })
        }
        return resp.status(200).json(
            response(200, "Product List", formattedResponse)
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}