import AdminAuthService from "./auth.service.js";
import {emailValidator} from "./auth.validator.js";
import response from "../../../utils/response.js";
import authService from "./auth.service.js";

export const addAdmin = async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json(
                response(400, "req.body is missing")
            );
        }

        const { error } = emailValidator.validate({ email: req.body.email });
        if (error) {
            return res.status(400).json(
                response(400, "email is not valid")
            );
        }

        const admin = await AdminAuthService.addAdmin(req.body);                //add admin to database

        if (!admin) {
            return res.status(500).json(
                response(500, "failed to add admin")
            );
        }

        return res.status(201).json(
            response(201, "admin added successfully", admin)
        );
    } catch (error) {
        return res.status(500).json(
            response(500, "internal server error")
        );
    }
};



export const login = async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json(
                response(400, "req.body is missing")
            );
        }

        const { email, password,fcmToken} = req.body;
        console.log(req.body , "req.body")

        const { error } = emailValidator.validate({ email ,fcmToken});
        if (error) {
            return res.status(400).json(
                response(400, "email is not valid")
            );
        }

        const admin = await AdminAuthService.login(email);                          //verfy password

        if (!admin || admin.password !== password) {
            
            return res.status(401).json(
                response(401, "invalid credentials")
            );
        }

        const payload = { _id: admin._id, email, role: "ADMIN" };
        const token = await AdminAuthService.generatetoken(payload);                //token generate

        await AdminAuthService.addToken({id:admin._id, token,fcmToken});                     //add token to database

        return res.status(200).json(
            response(200, "Login successfully", { token })
        );
    } catch (error) {
        return res.status(401).json(
            response(401, "unauthorized")
        );
    }
};

export async function adminProfile(req,resp){
    try {
        const profile = await authService.adminProfile(req);
        return resp.status(200).json(
            response(200,"admin profile",profile)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, "Internal Server Error")
        );
    }
}