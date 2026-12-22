import jwt from "jsonwebtoken";
import userAuthRepository from "../modules/user/auth/auth.repository.js";
import httpContext from 'express-http-context';

// const optionalUserAuthenticate = async (req, resp, next) => {
//     try {
//         const authHeader = req.headers.authorization;

//         //  If no token → guest user (skip auth)
//         if (!authHeader) {
//             return next();
//         }

//         const token = authHeader;

//         if (!token) {
//             return next(); // treat as guest
//         }

//         let decoded;
//         try {
//             decoded = jwt.verify(token, process.env.JWT_SECRET);
//         } catch (err) {
//             return next(); // invalid token → still guest
//         }

//         // check token from DB (optional but recommended)
//         const accessToken = await userAuthRepository.getToken(decoded.loginId);

//         if (!accessToken || accessToken !== token) {
//             return next(); //invalid → treat as guest
//         }

//         //set loginDetails only if valid
//         httpContext.set("loginDetails", decoded);

//         next();

//     } catch (error) {
//         // ❗ Never block request
//         next();
//     }
// };

export const optionalUserAuthenticate = async (req, resp, next) => {
    const guestUser = { loginId: null };

    try {
        const platform = req.headers.platform || "web";

        // Supports both "<token>" and "Bearer <token>"
        const rawToken = req.headers.authorization || "";
        const accessToken = rawToken.replace(/^Bearer\s+/i, "").trim();

        // No token -> guest
        if (!accessToken || accessToken === "null" || accessToken === "undefined") {
            httpContext.set("loginDetails", guestUser);
            return next();
        }

        const validateToken = jwt.verify(accessToken, process.env.JWT_SECRET);

        const fetchUserProfile = await userAuthRepository.getToken(validateToken.loginId);

        // User not found -> guest
        if (!fetchUserProfile) {
            httpContext.set("loginDetails", guestUser);
            return next();
        }

        // Deactivated account -> block
        if (fetchUserProfile.status === "Inactive") {
            return next(new UnauthorizedError("Your account has been deactivated"));
        }

        // Token must exist in the user's active sessions
        const isValidSession = fetchUserProfile.session?.some(
            (s) => s.accessToken === accessToken
        );

        if (!isValidSession) {
            httpContext.set("loginDetails", guestUser);
            return next();
        }

        // Valid user
        httpContext.set("loginDetails", {
            loginId: validateToken.loginId,
            platform
        });

        return next();
    } catch (e) {
        // Invalid/expired token -> treat as guest, but log the reason for debugging
        console.log("Optional auth error:", e.message);
        httpContext.set("loginDetails", guestUser);
        return next();
    }
};

export default optionalUserAuthenticate;