import jwt from "jsonwebtoken";
import UnauthorizedError from "../error/unAuthorize.error.js";
import userAuthRepository from "../modules/user/auth/auth.repository.js";
import httpContext from 'express-http-context';
import response from "../utils/response.js";

// const userAuthenticate = async (req, resp, next) => {
//     try {
//         const authHeader = req.headers.authorization;

//         if (!authHeader) {
//             return resp
//                 .status(401)
//                 .json(response(401, "authorization header missing"));
//         }

//         const token = authHeader;
//         if (!token) {
//             return resp.status(401).json(response(401, "token missing"));
//         }
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         console.log(decoded);
//         const accessToken = await userAuthRepository.getToken(decoded.loginId);
        

//         if (!accessToken) {
//             return next(new UnauthorizedError("User not found"));
//         }
//         if (accessToken?.status === "Inactive") {
//             return next(new UnauthorizedError("Your account has been deactivated"))
//         }
//         const isValidSession = accessToken.session.some(
//             s => s.accessToken === authHeader
//         );

//         if (!isValidSession) {
//             return next(
//                 new UnauthorizedError(
//                     "Session expired or logged out"
//                 )
//             );
//         }

//         httpContext.set("loginDetails", decoded);               //set global context of admin 
//         next();

//         // httpContext.set("loginDetails", { loginId: validateToken.loginId , platform});
//         // if (!accessToken || accessToken != token) {
//         //     return resp.status(403).json(response(403, "invalid token"));
//         // }

//         // httpContext.set("loginDetails", decoded);               //set global context of admin 
//         // next();

//     } catch (error) {
//         return resp.status(403).json(
//             response(403, "unauthorized")
//         );
//     }
// };

const userAuthenticate = async (req, resp, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return resp
                .status(401)
                .json(response(401, "authorization header missing"));
        }

        // supports both "Bearer <token>" and raw "<token>"
        const token = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7).trim()
            : authHeader.trim();

        if (!token) {
            return next(new UnauthorizedError("Token missing"));
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            const msg = err.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
            return next(new UnauthorizedError(msg));
        }

        const user = await userAuthRepository.getToken(decoded.loginId);
        if (!user) {
            return next(new UnauthorizedError("User not found"));
        }
        if (user.status === "Inactive") {
            return next(new UnauthorizedError("Your account has been deactivated"));
        }
console.log("header token :", token)
console.log("stored tokens:", user.session?.map(s => s.accessToken))
console.log("session count :", user.session?.length)
        const isValidSession = (user.session || []).some(s => s.accessToken === token);
        if (!isValidSession) {
            return next(new UnauthorizedError("Session expired or logged out"));
        }

        httpContext.set("loginDetails", decoded);
    } catch (error) {
        console.error("[AUTH ERROR]", error);
        return next(error);
    }
    next();
};

export default userAuthenticate;