import addressService from "./address.service.js";
import response from '../../../utils/response.js';
import {addressValidator,updateAddressValidator} from "./address.validator.js";
import  parseArrayField from  "../../../utils/arrayparse.js"

export async function addAddress(req, resp) {
    try {
        req.body.coordinates = parseArrayField(req.body.coordinates);
        const { value, error } = addressValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });
        console.log(value,"value")
        if (error || !value) {
            return resp.status(400).json(response(400, error.details[0].message));
        }
        
        const addAddress = await addressService.addAddress(value);
        return resp.status(201).json(response(201, "address added successfully"));
    } catch (error) {
        return resp.status(500).json(response(500, error || "Internal Server Error"));
    }
}

export async function editAddress(req, resp) {
    try {
        if (!req.body.id) {
            return resp.status(400).json(
                response(400, "Address id is required")
            );
        }

        // parse coordinates if coming as string
        if (req.body.coordinates) {
            req.body.coordinates = parseArrayField(req.body.coordinates);
        }

        // validate
        const { value, error } = updateAddressValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error || !value) {
            return resp.status(400).json(
                response(400, error.details[0].message)
            );
        }

        // call service
        const updated = await addressService.editAddress({
            id: req.body.id,
            ...value
        });

        if (!updated) {
            return resp.status(404).json(
                response(404, "Address not found")
            );
        }

        return resp.status(200).json(
            response(200, "Address updated successfully")
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function getAddress(req, resp) {
    try {
        const addresses = await addressService.getAddress(req);
        if (!addresses || addresses.length === 0) {
            return resp
                .status(200)
                .json(response(200, "No addresses found", []));
        }
        console.log(addresses);
        return resp.status(200).json(response(200, "list of user Address", addresses));
    } catch (error) {
        return resp.status(500).json(response(500, error || "Internal Server Error"));
    }
}

export async function deleteAddress(req,resp){
    try {
        console.log("body",req.body);
        const deleteAddress = await addressService.deleteAddress(req.body);
        console.log("delete" , deleteAddress)
        return resp.status(200).json(
            response(200,"Deleted Successfully", deleteAddress)
        )
    } catch (error) {
        console.log(error);
        return resp.status(500).json(response(500, error || "Internal Server Error"));
    }
}