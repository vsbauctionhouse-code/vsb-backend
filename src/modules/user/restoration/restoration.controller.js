

import restorationService from "./restoration.service.js";
import response from '../../../utils/response.js';
import {restorationValidator,updateRestorationValidator} from "./restoration.validator.js";
import  parseArrayField from  "../../../utils/arrayparse.js"

export async function addRestoration(req, resp) {   
    try {       
      // req.body.coordinates = parseArrayField(req.body.coordinates);
        const { value, error } = restorationValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });
        if (error || !value) {
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }
        
        const addRestoration = await restorationService.addRestoration(value);
        return resp.status(201).json(response(201, "restoration added successfully"));
    } catch (error) {
        return resp.status(500).json(response(500, error || "Internal Server Error"));
    }
}

export async function editRestoration(req, resp) {
    try {
        if (!req.body.id) {
            return resp.status(400).json(
                response(400, "Restoration id is required")
            );
        }

        // parse coordinates if coming as string
        // if (req.body.coordinates) {
        //     req.body.coordinates = parseArrayField(req.body.coordinates);
        // }

        // validate
        const { value, error } = updateRestorationValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error || !value) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            );
        }

        const updated = await restorationService.editRestoration({
            id: req.body.id,
            ...value
        });

        if (!updated) {
            return resp.status(404).json(
                response(404, "Restoration not found")
            );
        }

        return resp.status(200).json(
            response(200, "Restoration updated successfully")
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}
