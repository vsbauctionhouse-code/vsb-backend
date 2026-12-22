import response from "../../../utils/response.js";
import notificationService from "./notification.service.js";

export async function notificationList(req,resp){
    try {
        const result = await notificationService.notificationList(req.query);
        const responseData = response(200,"Notification list fetched successfully",result);
        return resp.status(200).json(responseData);
    } catch (error) {
        throw error
    }
}