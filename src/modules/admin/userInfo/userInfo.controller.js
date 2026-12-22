import userInfoService from "./userInfo.service.js";
import response from "../../../utils/response.js";
import BaseError from "../../../error/base.error.js";
const BASE_URL = process.env.BASE_URL;

export async function userList(req, resp) {
    try {
        const user = await userInfoService.userList(req.query);
        const formattedResponse = {
            ...user,
            userList:user.userList.map((user) => {
            return {
                ...user,
                profilePhoto: user.profilePhoto
                    ? `${BASE_URL}${user.profilePhoto}`
                    : null
            };
        })
        }
        resp.status(200).json(
            response(200, "user List", formattedResponse)
        )
    } catch (error) {
        console.log(error)
        resp.status(500).json(
            response(500, error || "Internal Server Error")
        )
    }
}

export async function userDetails(req, resp) {
    try {
        const details = await userInfoService.userDetails(req.query);
        // const formattedResponse = {
        //     ...details,
        //     profile: {
        //         ...details.profile,
        //         profilePhoto: BASE_URL + details.profile.profilePhoto
        //     },
        //     purchases: details.purchases.map((p) => ({
        //         ...p,
        //         productId: {
        //             ...p.productId,
        //             productPhotos: p.productId.productPhotos.map(
        //                 (img) => BASE_URL + img
        //             )
        //         }
        //     }))
        // };
        return resp.status(200).json(
            response(200, "details of user", details)
        )
    } catch (error) {
        throw new BaseError(500, error);
    }
}

export async function userStatus(req,resp){
    try {
        const update = await userInfoService.userStatus(req.body);
         return resp.status(200).json(
            response(200, "Updated Successfully")
        )
    } catch (error) {
        throw new BaseError(500, error);
    }
}

export async function paymentHistory(req, resp) {
    try {
        const history = await userInfoService.paymentHistory(req.query);
        return resp.status(200).json(
            response(200, "payment history", history)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}