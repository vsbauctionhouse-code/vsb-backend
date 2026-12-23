import userAuthService from "./auth.service.js";
import response from "../../../utils/response.js";
import { signupValidator } from "./auth.validator.js";
import { generateOtp } from "../../../utils/otpService.js";

export async function signup(req, resp) {
    console.log("User Signup : ");
    try {
        if (!req.body) {
            return resp.status(400).json(response(400, "req.body is required"));
        }

        const { value, error } = signupValidator.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            return resp
                .status(400)
                .json(response(400, "invalid data format", error.details));
        }

        const isUserExist = await userAuthService.isUserExist(value);

        if (isUserExist) {
            //check user exist before
            return resp.status(400).json(response(400, "user already exist"));
        }

        const otp = generateOtp();

        const payload = {
            ...value,
            otp,
        };
        const signup = await userAuthService.signup(payload); //add user to database

        return resp.status(201).json(response(201, "otp send successfully"));
    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}


export async function verifyOtp(req, resp) {
    try {
        console.log("REQUEST BODY:", req.body);
        console.log("FCM TOKEN:", req.body.fcmToken);
        const { email, otp, fcmToken } = req.body;

        if (!email || !otp) {
            return resp.status(400).json(response(400, "email and otp are required"));
        }
        const user = await userAuthService.getUser(req.body);
        if (otp != user.otp) {
            return resp.status(400).json(response(400, "otp is wrong"));
        }

        const payload = {
            loginId: user._id,
            email: user.email,
            role: "user",
        };

        const token = await userAuthService.generateToken(payload);

        const addToken = await userAuthService.addToken({
            id: payload.loginId,
            token,
            fcmToken: typeof fcmToken === "string" && fcmToken.trim() !== "" ? fcmToken.trim() : undefined,
        });
        // fcmToken});
        console.log("addToken", addToken)

        return resp.status(200).json(response(200, "otp is verified", { token, fcmToken }));
    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}

export async function login(req, resp) {
    try {
        const isExist = await userAuthService.isUserExist(req.body);
        if (!isExist) {
            return resp.status(400).json(response(400, "user does not exist"));
        }

        const otp = generateOtp();
        console.log(req.body);
        const payload = {
            otp,
            email: req.body.email,
        };
        console.log("payload", payload)
        const addOtp = await userAuthService.login(payload);
        return resp.status(200).json(response(201, "otp send successfully"));
    } catch (error) {
        resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}
