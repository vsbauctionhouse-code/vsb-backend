import profileService from "./profile.service.js";
import response from "../../../utils/response.js";
import { saveFile } from "../../../utils/fileHandler.js";
import profileValidator from "./profile.validator.js";



export async function profileDetails(req, resp) {
    try {
        const profile = await profileService.profileDetails();

        const BASE_URL = process.env.BASE_URL;

        const formattedProfile = {
            ...profile,
            profilePhoto: profile.profilePhoto
                ? `${BASE_URL}${profile.profilePhoto}`
                : null
        };

        resp.json(response(200, "user profile details", { formattedProfile }));
    } catch (error) {
        resp.status(500).json(response(200, error || "Internal Server Error"));
    }
}



export async function updateProfile(req, resp) {
    try {
        let profilePhoto;

        if (req.files?.profilePhoto) {
            console.log("file")
            profilePhoto = await saveFile(req.files.profilePhoto, "userProfile");
        }

        const payload = {
            ...req.body,
            ...(profilePhoto && { profilePhoto }),
        };

        //  if (typeof payload.coordinates === "string") {
        //     payload.coordinates = JSON.parse(payload.coordinates);
        // }

        const { value, error } = profileValidator.validate(payload, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            return resp
                .status(400)
                .json(response(400, "Invalid data format", error.details));
        }
        console.log(value);
        const updated = await profileService.updateProfile(value);

        if (!updated) {
            return resp.status(404).json(response(404, "User profile not found"));
        }

        return resp
            .status(200)
            .json(response(200, "User profile updated successfully"));
    } catch (error) {
        console.error(error);
        return resp
            .status(500)
            .json(response(500, error.message || "Internal Server Error"));
    }
}

export async function dashboard(req, resp) {
    try {
        const data = await profileService.dashboard(req);

        return resp.status(200).json(
            response(200, "dashboard data", data)
        );
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}