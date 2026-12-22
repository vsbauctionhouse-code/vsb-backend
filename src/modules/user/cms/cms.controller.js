import cmsService from "./cms.service.js";
import response from "../../../utils/response.js";

export async function getFaq(req, resp) {
    try {
        const faq = await cmsService.getFaq();
        return resp.status(200).json(
            response(200, "list of faq", faq)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Erorr")
        )
    }
}

export async function getAboutUs(req, resp) {
    try {
        const aboutUs = await cmsService.getAboutUs();
        return resp.status(200).json(
            response(200, "about us", aboutUs)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Erorr")
        )
    }
}

export async function getTerms(req, resp) {
    try {
        const terms = await cmsService.getTerms();
        return resp.status(200).json(
            response(200, "terms and condition", terms)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function getPrivacyAndPolicy(req, resp) {
    try {
        const data = await cmsService.getPrivacyAndPolicy();
        return resp.status(200).json({ code: 200, message: "privacy and policy", data: data })
    } catch (error) {
        resp.status(500).json({ success: false, message: error.message });
    }
}

export async function getListingDetails(req, resp) {
    try {
        const data = await cmsService.getListingDetails(req);
        return resp.status(200).json(
            response(200, "listing details", data)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        );
    }
}

export async function getBlogList(req, resp) {
    try {
        const data = await cmsService.getBlogList(req.query);
        return resp.status(200).json({ code: 200, message: "blog list", data: data })
    } catch (error) {
        resp.status(500).json({ success: false, message: error.message });
    }
}

export async function getBlogById(req, resp) {
    try {
        const data = await cmsService.getBlogById(req.query);
        return resp.status(200).json({ code: 200, message: "blog details", data: data })
    } catch (error) {
        resp.status(500).json({ success: false, message: error.message });
    }
}

export async function createConsultation(req, resp) {
    try {
        const data = await cmsService.createConsultation(req.body);
        return resp.status(200).json({ code: 200, message: "consultation created", data: data })
    } catch (error) {
        resp.status(500).json({ success: false, message: error.message });
    }
}

export async function getAcknowledge(req, res) {
    try {
        const acknowledge = await cmsService.getAcknowledge(req.query)

        return res.status(200).json({ code: 200, message: "acknowledge fetched", acknowledge })
    } catch (error) {
        throw error
    }
}
