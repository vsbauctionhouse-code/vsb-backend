import notificationRepository from "./notification.repository.js";
import httpContext from "express-http-context";

class NotificationService {

    // Save single notification
    async saveNotification({ userId, title, message, type = "INFO" }) {
        try {
            return await notificationRepository.saveNotification({
                userId,
                title,
                message,
                type
            });
        } catch (error) {
            throw error;
        }
    }

    //  Save multiple notifications (used in bidPlace)
    async saveBulkNotifications(users, title, message, type = "INFO") {
        try {
            const data = users.map(u => ({
                userId: u.userId,
                title,
                message,
                type
            }));
            console.log("saveBid" , data)

            return await notificationRepository.saveManyNotifications(data);
        } catch (error) {
            throw error;
        }
    }

    //  Get notifications
    // async getUserNotifications(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");
    //         const userId = loginDetails.loginId;
    //         return await notificationRepository.getUserNotifications(userId);
    //     } catch (error) {
    //         throw error;
    //     }
    // }

async getUserNotification(req){
    try {
        const getNotification = await notificationRepository.getNotification(req)
        return getNotification
    } catch (error) {
        throw error
    }
}

    //  Mark one as read
    async markAsRead(notificationId) {
        try {
            return await notificationRepository.markAsRead(notificationId);
        } catch (error) {
            throw error;
        }
    }

    //  Mark all as read
    async markAllAsRead(userId) {
        try {
            return await notificationRepository.markAllAsRead(userId);
        } catch (error) {
            throw error;
        }
    }
}

export default new NotificationService();