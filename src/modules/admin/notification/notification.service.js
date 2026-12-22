import notificationRepository from "./notification.repository.js";

class notificationService{

    async saveNotification(req){
        try {
            const notification = await notificationRepository.saveNotification(req);
            return notification;
        } catch (error) {
            throw error;
        }
    }

    async notificationList(req){
        try {
            const notification = await notificationRepository.notificationList(req);
            return notification;
        } catch (error) {
            throw error;
        }
    }
}

export default new notificationService();