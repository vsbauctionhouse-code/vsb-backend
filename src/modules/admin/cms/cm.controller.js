import { cmsService } from "./cms.service.js";
import { saveFile } from "../../../utils/fileHandler.js";

const response = (statusCode, message, data) => ({
  statusCode,
  message,
  data,
});

export const addAboutUs = async (req, res, next) => {
  try {
    const addAboutUs = await cmsService.addAboutUs(req.body);
    res.status(200).json(response(200, "about us added"));
  } catch (error) {
    next(error);
  }
};

export const editAboutUs = async (req, res, next) => {
  try {
    const editAboutUs = await cmsService.editAboutUs(req.body);
    res.status(200).json(response(200, " about us editted"));
  } catch (error) {
    next(error);
  }
};

export const getAboutUs = async (req, res, next) => {
  try {
    const { id } = req.query;
    const getAboutUs = await cmsService.getAboutUs(id);
    res.status(200).json(response(200, "getting about us", getAboutUs));
  } catch (error) {
    next(error);
  }
};

// export const getAboutUsViaId = async (req, res, next) => {
//   try {
//     const { id } = req.query;
//     const getAbout = await cmsService.getAboutUsViaId(id);
//     res.status(200).json(response(200, "gettin about us via id", getAbout));
//   } catch (error) {
//     next(error);
//   }
// };

// export const deleteAboutUs = async (req, res, next) => {
//   try {
//     const { id } = req.query;
//     const deleteAboutUs = await cmsService.deleteAboutUs(id);
//     res.status(200).json(response(200, " about us deleted ", deleteAboutUs));
//   } catch (error) {
//     next(error);
//   }
// };

export const addTermsAndConditions = async (req, res, next) => {
  try {
    const addTermsAndConditions = await cmsService.addTermsAndConditions(
      req.body,
    );
    res
      .status(200)
      .json(response(200, " terms and contions added"));
  } catch (error) {
    next(error);
  }
};

export const editTermsAndConditions = async (req, res, next) => {
  try {
    const editTermsAndConditions = await cmsService.editTermsAndConditions(
      req.body,
    );
    console.log(req.body);
    res.status(200).json(response(200, "updated successfully"));
  } catch (error) {
    next(error);
  }
};

export const getTermsAndConditions = async (req, res, next) => {
  try {
    const getTermsAndConditions = await cmsService.getTermsAndConditions();
    res
      .status(200)
      .json(
        response(200, " getting terms and conditions", getTermsAndConditions),
      );
  } catch (error) {
    next(error);
  }
};

export const getTermsAndConditionsViaId = async (req, res, next) => {
  try {
    const { id } = req.query;
    const getViaId = await cmsService.getTermsAndConditionsViaId(id);
    res.status(200).json(response(200, "getting content via Id", getViaId));
  } catch (error) {
    next(error);
  }
};

export const deleteTermsAndConditions = async (req, res, next) => {
  try {
    const { id } = req.query;
    const deleteTermsAndConditions =
      await cmsService.deleteTermsAndConditions(id);
    res.status(200).json(response(200, "deleted", deleteTermsAndConditions));
  } catch (error) {
    next(error);
  }
};

export const addFaq = async (req, res, next) => {
  try {
    const addFaq = await cmsService.addFaq(req.body);
    console.log(addFaq);
    res.status(201).json({ code: 201, message: "faq added succesfully" });
  } catch (error) {
    next(error);
  }
};

export const editFaq = async (req, res, next) => {
  try {
    console.log(req.body)
    const editFaq = await cmsService.editFaq(req.body);
    res.status(200).json({ code: 200, message: "updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteFaq = async (req, res, next) => {
  try {
    const { id } = req.query;
    const deleteFaq = await cmsService.deleteFaq(id);
    res.status(201).json({ code: 201, message: "deleted sucessfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFaq = async (req, res, next) => {
  try {
    const result = await cmsService.getFaq(req.query);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export async function addPrivacyAndPolicy(req, resp) {
  try {
    await cmsService.addPrivacyAndPolicy(req.body);
    resp.status(201).json({ code: 201, message: "created sucessfully" });
  } catch (error) {
    resp.status(500).json({ success: false, message: error.message });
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

export async function updatePrivacy(req, resp) {
  try {
    await cmsService.updatePrivacy(req.body);
    return resp.status(200).json({ code: 200, message: "Updated sucessfully" })
  } catch (error) {
    resp.status(500).json({ success: false, message: error.message });
  }
}

export async function addBlog(req, resp) {
  try {

    if (!req.files || !req.files.blogImage) {
      return resp.status(400).json(response(400, "blog image is required"));
    }
    const blogImage = await saveFile(req.files.blogImage, "blog");

    const payload = { ...req.body, blogImage }
    await cmsService.addBlog(payload);
    return resp.status(201).json({ code: 201, message: "blog added sucessfully" })
  } catch (error) {
    resp.status(500).json({ success: false, message: error.message });
  }
}

export async function updateBlog(req, resp) {
  try {

    if (req.files && req.files.blogImage) {
      const blogImage = await saveFile(req.files.blogImage, "blog");
      const payload = { ...req.body, blogImage }
      await cmsService.updateBlog(req.body);
    }
    else {
      await cmsService.updateBlog(req.body);
    }

    return resp.status(200).json({ code: 200, message: "blog updated sucessfully" })
  } catch (error) {
    resp.status(500).json({ success: false, message: error.message });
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


