import Notification from "./notification.model.js";
import mongoose from "mongoose"
import httpContext from "express-http-context";

class NotificationRepository {

    async saveNotification(data) {
        try {
            return await Notification.create({
                ...data,
                addedDate: new Date(),
                modifiedDate: new Date()
            });
        } catch (error) {
            throw error;
        }
    }


    async saveManyNotifications(dataArray) {
        try {
            const formattedData = dataArray.map(item => ({
                ...item,
                addedDate: new Date(),
                modifiedDate: new Date()
            }));

            return await Notification.insertMany(formattedData);
        } catch (error) {
            throw error;
        }
    }

    // async getUserNotifications(userId) {
    //     try {
    //         return await Notification.find({ userId })
    //             .select("title message addedDate")
    //             .sort({ addedDate: -1 })
    //             .lean();
    //     } catch (error) {
    //         throw error;
    //     }
    // }

    async getNotification(req) {
        try {
            const loginDetails = httpContext.get("loginDetails")
            const filter = {
                userId: new mongoose.Types.ObjectId(loginDetails.loginId)
            }
            const result = await Notification.find(filter).select(
                "title  message  addedDate").sort({ addedDate: -1 }).lean()

            return result

        } catch (error) {
            throw error
        }
    }



    async markAsRead(notificationId) {
        try {
            return await Notification.findByIdAndUpdate(
                notificationId,
                { isRead: true, modifiedDate: new Date() },
                { new: true }
            );
        } catch (error) {
            throw error;
        }
    }


    async markAllAsRead(userId) {
        try {
            return await Notification.updateMany(
                { userId, isRead: false },
                { isRead: true, modifiedDate: new Date() }
            );
        } catch (error) {
            throw error;
        }
    }
}

export default new NotificationRepository();