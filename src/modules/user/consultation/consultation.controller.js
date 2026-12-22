
import consultationService from "./consultation.service.js";
import response from '../../../utils/response.js';
import {consultationValidator,updateConsultationValidator} from "./consultation.validator.js";
import  parseArrayField from  "../../../utils/arrayparse.js"

export async function addConsultation(req, resp) {   
    try {       
      // req.body.coordinates = parseArrayField(req.body.coordinates);
        const { value, error } = consultationValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });
        if (error || !value) {
            return resp.status(400).json(response(400, "invalid data format", error.details));
        }
        
        const addConsultation = await consultationService.addConsultation(value);
        return resp.status(201).json(response(201, "consultation added successfully"));
    } catch (error) {
        return resp.status(500).json(response(500, error || "Internal Server Error"));
    }
}

export async function editConsultation(req, resp) {
    try {
        if (!req.body.id) {
            return resp.status(400).json(
                response(400, "Consultation id is required")
            );
        }

        // parse coordinates if coming as string
        // if (req.body.coordinates) {
        //     req.body.coordinates = parseArrayField(req.body.coordinates);
        // }

        // validate
        const { value, error } = updateConsultationValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error || !value) {
            return resp.status(400).json(
                response(400, "invalid data format", error.details)
            );
        }

        // call service
        const updated = await consultationService.editConsultation({
            id: req.body.id,
            ...value
        });

        if (!updated) {
            return resp.status(404).json(
                response(404, "Consultation not found")
            );
        }

        return resp.status(200).json(
            response(200, "Consultation updated successfully")
        );

    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}
