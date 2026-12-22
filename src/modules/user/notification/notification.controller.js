import notificationService from "./notification.service.js";
import response from "../../../utils/response.js";

export async function getUserNotifications(req,resp){
    try {
        const notifications = await notificationService.getUserNotification(req.query);
        return resp.status(200).json(
            response(200,"user notifications",notifications)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500,error.message || "Internal Server Error")
        )
    }
}