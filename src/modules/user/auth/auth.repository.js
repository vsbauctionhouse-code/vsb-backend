import userRegister from "./auth.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import { sendOtpEmail } from "../../../utils/otpService.js";

class userAuthRepository {

    async signup(req) {
        try {
            const addData = {
                ...req,
            };
            const filter = {
                email: req.email
            };

            const user = await userRegister.findOne(filter).lean();

            if (user) {
                await userRegister.updateOne(filter, { fullName: req.fullName, otp: req.otp });
            } else {
                await userRegister.create(addData);
            }

            await sendOtpEmail(req.email, req.fullName, req.otp);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async isUserExist(req) {
        try {
            const filter = {
                email: req.email,
                isVerified: true
            }

            const isExist = await userRegister.findOne(filter).lean();
            console.log(isExist);
            return isExist ? true : false;

        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async addToken(req) {
        try {
            const MAX_DEVICE = 2;
            const userId = new mongoose.Types.ObjectId(req.id);

            const fcmToken =
                typeof req.fcmToken === "string" && req.fcmToken.trim() !== ""
                    ? req.fcmToken.trim()
                    : null;

            // Same device logging in again: remove its old session so it doesn't use a second slot
            if (req.deviceId) {
                await userRegister.updateOne(
                    { _id: userId },
                    { $pull: { session: { deviceId: req.deviceId } } }
                );
            }

            const user = await userRegister.findOneAndUpdate(
                { _id: userId },
                {
                    $set: { isVerified: true },
                    $push: {
                        session: {
                            $each: [{
                                accessToken: req.token,
                                fcmToken,
                                deviceType: req.deviceType || null,
                                deviceId: req.deviceId || null,
                                loginAt: new Date(),
                            }],
                            $slice: -MAX_DEVICE, // keep newest 2, drop the oldest
                        },
                    },
                },
                { new: true }
            );

            if (!user) throw new baseError(404, "User not found");
            return true;
        } catch (error) {
            if (error instanceof baseError) throw error;
            throw new baseError(500, error.message || error);
        }
    }

    async getToken(id) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(id)
            }

            const token = await userRegister.findById(filter).select('status session').lean();
            return token;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getUser(req) {
        try {

            const filter = {
                email: req.email,
                isActive: true //fetch only Active user
            }

            const user = await userRegister.findOne(filter).select(' _id otp email').lean();
            return user;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async login(req) {
        try {

            console.log("static" , process.env.STATIC_OTP)
            const email = req.email.trim().toLowerCase();
            // STATIC_OTP_EMAIL can hold one or more test emails, separated by commas
            const testEmails = (process.env.STATIC_OTP_EMAIL || "")
                .split(",")
                .map((item) => item.trim().toLowerCase())
                .filter(Boolean);
            const isTestEmail = Boolean(process.env.STATIC_OTP) && testEmails.includes(email);
            const otp = isTestEmail ? process.env.STATIC_OTP : req.otp;

            const filter = {
                email: req.email,
                isActive: true
            };
            const update = { otp };

            const login = await userRegister.findOneAndUpdate(filter, update, { new: true }).lean();

            if (!login) {
                throw new baseError(404, 'User not found or inactive');
            }

            // test emails use the fixed OTP, so no email is sent
            if (!isTestEmail) {
                await sendOtpEmail(login.email, login.fullName, otp);
            }
            return login;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async login(req){
    //       const filter = {
    //             email: req.email,
    //             isActive: true
    //         };
    //         const update = {
    //             otp: req.otp
    //         };

    //         const login = await userRegister.findOneAndUpdate(filter, update, { new: true }).lean();

    //         if (!login) {
    //             throw new baseError(404, 'User not found or inactive');
    //         }

    //         await sendOtpEmail(login.email, login.fullName, req.otp);
    //         return login;
    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }
    
    // async login(req) {
    //     try {
    //         const email = req.email.trim().toLowerCase();
    //         const staticEmail = (process.env.STATIC_OTP_EMAIL || '').trim().toLowerCase();
    //         const staticOtp = process.env.STATIC_OTP;

    //         console.log({ email, staticEmail, hasStaticOtp: !!staticOtp }); // temporary debug

    //         const otp = staticEmail && email === staticEmail && staticOtp
    //             ? staticOtp
    //             : req.otp;

    //         const filter = { email, isActive: true };
    //         const update = { otp };

    //         const login = await userRegister.findOneAndUpdate(filter, update, { new: true }).lean();

    //         if (!login) {
    //             throw new baseError(404, 'User not found or inactive');
    //         }

    //         await sendOtpEmail(login.email, login.fullName, otp);
    //         return login;
    //     } catch (error) {
    //         if (error instanceof baseError) throw error;
    //         throw new baseError(500, error.message || error);
    //     }
    // }
 }

export default new userAuthRepository();
