import jwt from "jsonwebtoken";
import httpContext from "express-http-context";
import unAuthError from "../error/unAuthorize.error.js";
import AdminAuthRepository from "../modules/admin/auth/auth.repository.js";
import response from "../utils/response.js";


export default async function adminAuthenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json(
                response(401, "authorization header missing")
            );
        }
        const token = authHeader;
        if (!token) {
            return res.status(401).json(
                response(401, "token missing")
            );
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log(decoded);
        const accessToken = await AdminAuthRepository.getToken(decoded._id);

        if (!accessToken || accessToken !== token) {
            return res.status(401).json(
                response(401, "invalid token")
            );
        }

        httpContext.set("loginDetails", decoded);               //set global context of admin 
        next();

    } catch (error) {
        return res.status(401).json(
            response(401, "unauthorized")
        );
    }
}



