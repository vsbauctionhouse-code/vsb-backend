import consultationService from "./consultation.service.js";
import response from "../../../utils/response.js";
import BaseError from "../../../error/base.error.js";
const BASE_URL = process.env.BASE_URL;

export async function getAllConsultations(req, resp) {
  try {
    const consultations = await consultationService.getAllConsultations(
      req.query,
    );

    consultations.data = consultations.data.map((a) => ({

      ...a,
      categoryId: a.categoryId?._id || null,
      categoryName: a.categoryId?.categoryName || null,

      categoryLogo: a.categoryId?.categoryLogo
        ? `${BASE_URL}${a.categoryId.categoryLogo}`
        : null,

      uploadPhotos:
        a.uploadPhotos?.map(
          (photo) => `${BASE_URL}${photo}`
        ) || []
    }));
    //   consultations.data.forEach((a) =>{
    //     a.categoryId = a.categoryId?._id || null;
    //     a.categoryName = a.categoryId?.categoryName || "fdfddull";
    //     a.categoryLogo = a.categoryId?.categoryLogo? `${BASE_URL}${a.categoryId.categoryLogo}`:null;
    // });

    resp.status(200).json(response(200, "consultation details", consultations));
  } catch (error) {
    console.log(error);

    resp.status(500).json(response(500, error || "Internal Server Error"));
  }
}

export async function singleConsultation(req, resp) {
  try {
    const consultation = await consultationService.singleConsultation(
      req.query,
    );
    resp.status(200).json(response(200, "consultation details", consultation));
  } catch (error) {
    console.log(error);
    resp.status(500).json(response(500, error || "Internal Server Error"));
  }
}
