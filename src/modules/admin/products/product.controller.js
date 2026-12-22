import productService from "./product.service.js";
import response from "../../../utils/response.js";
import { productValidator, updateProductValidator } from "./product.validator.js";
import { saveFile } from "../../../utils/fileHandler.js";
const BASE_URL = process.env.BASE_URL;

export async function addProduct(req, resp) {
    try {
        if (!req.files.productPhotos) {
            return resp.status(400).json(message(400, "productPhoto is required"));
        }

        const productPhotos = await saveFile(req.files.productPhotos, "products");

        const payload = {
            ...req.body,
            productPhotos: Array.isArray(productPhotos)
                ? productPhotos
                : [productPhotos], //convert single img inside array
        };
        const { value, error } = productValidator.validate(payload, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            return resp
                .status(400)
                .json(response(400, "invalid data format", error.details));
        }
        const addProduct = await productService.addProduct(value);

        return resp.status(201).json(response(201, "product added successfully"));
    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}


export async function getAllPoducts(req, resp) {
    try {
        const products = await productService.getAllPoducts(req.query);
        console.log(products);
        const BASE_URL = process.env.BASE_URL;

        const formattedProducts = products.products.map((product) => ({
            ...product,
            productPhotos: Array.isArray(product.productPhotos)
                ? product.productPhotos.map((p) => `${BASE_URL}${p}`)
                : [],
        }));

        const formattedResponse = {
            products: formattedProducts,
            totalPages: products.totalPages
        }

        return resp.status(200).json(response(200, "list of products", formattedResponse));

    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function updateProductStatus(req, resp) {
    try {
        const updateStatus = await productService.updateProductStatus(req.query);
        return resp.status(200).json(response(200, "product status updated successfully"));
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function updateProductDetails(req, resp) {
    try {
        const { value, error } = updateProductValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });
        console.log(value)
        if (!value) {
            return resp.status(400).json(
                response(400, "Invalid request payload")
            );
        }
        if (error) {
            return resp.status(400).json(response(400, "incorrect data format", error.details));
        }

        let payload = {
            ...value
        }
        if (req.files && req.files.productPhotos) {
            payload.productPhotos = await saveFile(req.files.productPhotos, "products");
        }

        const updateDetails = await productService.updateProductDetails(payload);
        return resp.status(200).json(response(200, "product details updated successfully"));
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function productDetails(req, resp) {
    try {
        const productDetails = await productService.productDetails(req.query);

        const product = {
            ...productDetails,
            productPhotos: productDetails.productPhotos.map((p) => {
                return `${BASE_URL}${p}`
            })
        }
        return resp.status(200).json(response(200, "product details", product));
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function productList(req, resp) {
    try {
        const productList = await productService.productList(req.query);
        resp.status(200).json(response(200, "list of products", { productList }));
    } catch (error) {
        resp.status(500).json(response(500, error.message || "Internal Server Error"));
    }
}

export async function deleteProduct(req, resp) {
    try {
        const result = await productService.deleteProduct(req.body);

        resp.status(200).json(
            response(200, "Product deleted successfully")
        );

    } catch (error) {
        resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}