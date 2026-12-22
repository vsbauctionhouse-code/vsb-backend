import AdminNotification from "./notification.model.js";

class notificationRepository{

    async saveNotification(req){
        try {
            const insertData = {
                title:req.title,
                body:req.body,
                type:req.type,
                addedDate:req.addedDate
            }
            const insertQuery = await AdminNotification.create(insertData);
            return insertQuery;
        } catch (error) {
            throw error;
        }
    }

    async notificationList(req){
        try {
            const filter = {
                isRead:false
            }
            const getQuery = await  AdminNotification.find(filter).lean();
            return getQuery;
        } catch (error) {
            throw error;
        }
    }
}

export default new notificationRepository();