import generalSettingService from "./generalSetting.service.js";
import response from "../../../utils/response.js";
import { generalSettingValidator } from "./generalSetting.validator.js";

export async function addGeneralSetting(req,resp){
    try {
        // if(! req.body.depositAmount || !req.body.tax ){
        //     return resp.status(400).json(
        //         response(400,"invalid data format")
        //     )
        // }
        req.body.depositAmount = Number(req.body?.depositAmount);
        if(req.body.tax){
            req.body.tax = Number(req.body?.tax);
        }
        const {value , error } = generalSettingValidator.validate(req.body,{
            abortEarly:false,
            stripUnknown:true
        });
        if(error){
            return resp.status(400).json(
                response(400,"invalid data format",error.details)
            )
        }
        const generalSetting = await generalSettingService.addGeneralSetting(value);
        resp.status(201).json(
            response(201,"added successfully")
        )
    } catch (error) {
        return resp.status(500).json(
            response(500,error.message || "Internal Server Error")
        )
    }
}

export async function getGeneralSetting(req,resp){
    try {
        const generalSetting = await generalSettingService.getGeneralSetting(req);
        return resp.status(200).json(
            response(200,"general setting",generalSetting)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500,error || "Internal Server Error")
        )
    }
}

export async function updateGeneralSetting(req,resp){
    try {
        // if(! req.body.depositAmount || !req.body.tax ){
        //     return resp.status(400).json(
        //         response(400,"invalid data format")
        //     )
        // }
        req.body.depositAmount = Number(req.body?.depositAmount);
        if(req.body.tax){
            req.body.tax = Number(req.body?.tax);
        }
        const {value , error } = generalSettingValidator.validate(req.body,{
            abortEarly:false,
            stripUnknown:true
        });
        if(error){
            return resp.status(400).json(
                response(400,error?.details[0]?.message)
            )
        }
        
        const update = await generalSettingService.updateGeneralSetting(value);
        return resp.status(200).json(
            response(200,"updated successfully")
        )
    } catch (error) {
        return resp.status(500).json(
            response(500,error.message || "Internal Server Error")
        )
    }
}