import { auctionService } from "./auction.service.js";
import { saveFile } from "../../../utils/fileHandler.js";
import response from "../../../utils/response.js";
import {
  auctionValidator,
  updateAuctionValidator,
} from "./auction.validator.js";
import parseArrayField from "../../../utils/arrayparse.js";
const BASE_URL = process.env.BASE_URL;
import { dateFormatter } from "../../../utils/dateFormatter.js";
import checkProductUsage from "../../../utils/checkProductUsage.js";


export const addAuction = async (req, resp, next) => {
  try {
    console.log("REQ BODY:", req.body);

    req.body.productId = parseArrayField(req.body.productId);
    req.body.lotId = parseArrayField(req.body.lotId);

    const { value, error } = auctionValidator.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return resp
        .status(400)
        .json(response(400, "invalid data format", error.details));
    }

    //check for products already exist
    let messages = await checkProductUsage(value.productId);
    console.log("message", messages);
    if (messages.length > 0) {
      return resp.status(400).json(
        response(400, messages)
      );
    }

    //check for lot already exist or not
    messages = await auctionService.checkLotUsageInAuction(value.lotId);
    console.log("message", messages);
    if (messages.length > 0) {
      return resp.status(400).json(
        response(400, messages)
      );
    }
    //Date validation
    const startDate = new Date(value.startDate);
    const endDate = new Date(value.endDate);
    const now = new Date();

    if (startDate >= endDate) {
      return resp.status(400).json(
        response(400, "startDate must be less than endDate")
      );
    }

    //prevent past auction
    if (startDate < now) {
      return resp.status(400).json(
        response(400, "startDate cannot be in the past")
      );
    }

    // Image validation
    if (!req.files || !req.files.auctionImage) {
      return resp.status(400).json(response(400, "auctionImage is required"));
    }

    const auctionImage = await saveFile(req.files.auctionImage, "auction");

    const payload = {
      ...value,
      auctionImage,
    };

    console.log("PAYLOAD:", payload);

    await auctionService.addAuction(payload);

    return resp.status(201).json(
      response(201, "auction created successfully")
    );

  } catch (error) {
    console.error(error);
    return resp
      .status(500)
      .json(response(500, error.message || "Internal Server Error"));
  }
};

export const getAllAuction = async (req, resp) => {
  try {
    const getAuction = await auctionService.getAllAuction(req.query);
    const formattedResponse = {
      ...getAuction,
      allAuction: undefined,
      auctions: getAuction.allAuction.map((a) => {
        return {
          ...a,
          startDate: dateFormatter(a.startDate),
          endDate: dateFormatter(a.endDate),
          auctionImage: `${BASE_URL}${a.auctionImage}`,
        };
      }),
    };
    resp.status(200).json(response(200, "all auctions", formattedResponse));
  } catch (error) {
    console.log("error", error);
    resp.status(500).json(response(500, error || "Internal Server Error"));
  }
};

// export const updateAuction = async (req, resp) => {
//   try {
//     req.body.productId = parseArrayField(req.body.productId);
//     req.body.lotId = parseArrayField(req.body.lotId);
//     console.log(req.body);
//     const { value, error } = updateAuctionValidator.validate(req.body, {
//       abortEarly: false,
//       stripUnknown: true,
//     });

//     if (error) {
//       return resp
//         .status(400)
//         .json(response(400, "invalid data format", error.details));
//     }
//     console.log(value);

//     const updateAuction = await auctionService.updateAuction(value);
//     return resp.status(200).json(response(200, "auction updated successfully"));
//   } catch (error) {
//     return resp
//       .status(500)
//       .json(response(500, error || "Internal Server Error"));
//   }
// };


export const updateAuction = async (req, resp) => {
  try {
    req.body.productId = parseArrayField(req.body.productId);
    req.body.lotId = parseArrayField(req.body.lotId);

    const { value, error } = updateAuctionValidator.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return resp
        .status(400)
        .json(response(400, "invalid data format", error.details[0].message));
    }
    let messages = await checkProductUsage(value.productId,
      { excludeAuctionId: value.id });
    console.log("message---------------", messages);
    if (messages.length > 0) {
      return resp.status(400).json(
        response(400, messages)
      );
    }

    //check for lot in other auction
    messages = await auctionService.checkLotUsageInAuction(value.lotId, { excludeAuctionId: value.id });
    console.log("message", messages);
    if (messages.length > 0) {
      return resp.status(400).json(
        response(400, messages)
      );
    }

    let payload = { ...value };

    // Handle image update (optional)
    if (req.files && req.files.auctionImage) {
      const auctionImage = await saveFile(req.files.auctionImage, "auction");
      payload.auctionImage = auctionImage;
    }

    const updatedAuction = await auctionService.updateAuction(payload);

    if (!updatedAuction) {
      return resp
        .status(400)
        .json(response(400, "failed to update auction"));
    }

    return resp
      .status(200)
      .json(response(200, "auction updated successfully", updatedAuction));

  } catch (error) {
    console.error(error);
    return resp
      .status(500)
      .json(response(500, error.message || "Internal Server Error"));
  }
};

export const auctionDetails = async (req, resp) => {
  try {
    const auctionDetails = await auctionService.auctionDetails(req.query);
    const formattedResponse = {
      ...auctionDetails,
      startDate: dateFormatter(auctionDetails.startDate),
      endDate: dateFormatter(auctionDetails.endDate),
      auctionImage: `${BASE_URL}${auctionDetails.auctionImage}`,
      product: auctionDetails.product.map((p) => ({
        ...p,
        productId: {
          ...p.productId,
          productPhotos: p.productId.productPhotos.map(
            (img) => `${BASE_URL}${img}`,
          ),
        },
      })),
      lot: auctionDetails.lot.map((l) => ({
        ...l,
        lotId: {
          ...l.lotId,
          lotImage: `${BASE_URL}${l.lotId.lotImage}`,
        },
      })),
    };
    return resp
      .status(200)
      .json(response(200, "auction details", formattedResponse));
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error.message || "Internal Server Error"));
  }
};

export async function updateAuctionStatus(req, resp) {
  try {
    const updateStatus = await auctionService.updateAuctionStatus(req.query);
    return resp.status(200).json(response(200, "status updated successfully"));
  } catch (error) {
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

export async function deleteAuction(req, resp) {
  try {
    if (!req.body.auctionId) {
      return resp.status(400).json(
        response(400, "auctionId is required")
      )
    }
    console.log("hii")
    const deleteQuery = await auctionService.deleteAuction(req.body);
    return resp.status(200).json(
      response(200, "Deleted Successfully")
    )
  } catch (error) {
    console.log(error)
    return resp
      .status(500)
      .json(response(500, error || "Internal Server Error"));
  }
}

