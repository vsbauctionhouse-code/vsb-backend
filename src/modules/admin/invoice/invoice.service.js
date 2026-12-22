import mongoose from "mongoose";

import invoiceRepository from "./invoice.repository.js";
import Invoice from "./invoice.model.js";

import Auction from "../auction/auction.model.js";
import Product from "../products/product.model.js";
import Lot from "../lot/lot.model.js";
import {Bid} from "../../user/bid/bid.model.js";

import  UserRegister  from "../../user/auth/auth.model.js";
import UserProfile from "../../user/profile/profile.model.js";

// Import your existing PDF generator.
// Update this path according to where you placed that file.
import {
    buildInvoiceData,
    generateInvoice
} from "../../../utils/invoice.js";


const invoiceService = {

    // async createWinnerInvoice(result) {
    //     try {
    //         const { user, auction, item, winningBid } = result;

    //         if (!winningBid?._id || !winningBid?.userId) {
    //             throw new Error("Winning bid details are missing");
    //         }

    //         const {
    //             _id: bidId,
    //             auctionId,
    //             productId,
    //             lotId,
    //             userId,
    //             bidAmount
    //         } = winningBid;

    //         // Create a unique key for each auction item
    //         const invoiceKey = `${auctionId}_${productId || lotId}`;

    //         // Prevent duplicate invoice generation
    //         const existingInvoice =
    //             await invoiceRepository.findByInvoiceKey(invoiceKey);

    //         if (existingInvoice) {
    //             console.log("Invoice already exists:", existingInvoice.invoiceNumber);
    //             return existingInvoice;
    //         }

    //         // Fetch auction
    //         const auctionData = await Auction.findById(auctionId).lean();

    //         if (!auctionData) {
    //             throw new Error("Auction not found");
    //         }

    //         // Fetch winner
    //         const winner = await UserRegister.findById(userId).lean();

    //         if (!winner) {
    //             throw new Error("Winner not found");
    //         }

    //         // Fetch winner's billing address
    //         const billingAddress = await UserProfile.findOne({
    //             userId,
    //             addressFor: "Billing"
    //         }).lean();

    //         // Fetch product or lot
    //         let itemName = item || "Auction Item";
    //         let itemDescription = "";
    //         let itemNumber = "";

    //         if (productId) {
    //             const product = await Product.findById(productId).lean();

    //             if (!product) {
    //                 throw new Error("Product not found");
    //             }

    //             itemName = product.productName;
    //             itemDescription = product.productDescription || "";
    //             itemNumber = product._id.toString();

    //         } else if (lotId) {
    //             const lot = await Lot.findById(lotId).lean();

    //             if (!lot) {
    //                 throw new Error("Lot not found");
    //             }

    //             itemName = lot.lotName;
    //             itemDescription = lot.lotDescription || "";
    //             itemNumber = lot._id.toString();
    //         }

    //         // Generate invoice number
    //         const invoiceNumber = `VSB-${Date.now()}`;

    //         const invoiceDate = new Date();

    //         // Set due date to 7 days after invoice generation
    //         const dueDate = new Date(invoiceDate);
    //         dueDate.setDate(dueDate.getDate() + 7);

    //         // Prepare customer details
    //         const customer = {
    //             fullName: winner.fullName,
    //             email: winner.email,
    //             mobile: billingAddress?.mobile || "",
    //             addressLine1: billingAddress?.addressLine1 || "",
    //             addressLine2: billingAddress?.addressLine2 || "",
    //             locality: billingAddress?.locality || "",
    //             pincode: billingAddress?.pincode || "",
    //             clientNo: userId.toString(),
    //             bidderNo: userId.toString()
    //         };

    //         // Prepare invoice data for existing PDF generator
    //         const invoiceData = buildInvoiceData({
    //             auction: {
    //                 invoiceNumber,
    //                 invoiceDate,
    //                 dueDate,
    //                 auctionDetails: auctionData.title,

    //                 shipTo: [
    //                     winner.fullName,
    //                     billingAddress?.addressLine1,
    //                     billingAddress?.addressLine2,
    //                     billingAddress?.locality,
    //                     billingAddress?.pincode
    //                 ].filter(Boolean).join(", "),

    //                 bank: {
    //                     bankName: process.env.BANK_NAME,
    //                     accountName: process.env.BANK_ACCOUNT_NAME,
    //                     accountNumber: process.env.BANK_ACCOUNT_NUMBER,
    //                     ifsc: process.env.BANK_IFSC,
    //                     swift: process.env.BANK_SWIFT,
    //                     branch: process.env.BANK_BRANCH
    //                 }
    //             },

    //             customer: {
    //                 telephone: billingAddress?.mobile || "",
    //                 email: winner.email || ""
    //             },

    //             lots: [
    //                 {
    //                     lotNumber: item._id.toString(),
    //                     description: winningBid.productId
    //                         ? item.productName
    //                         : item.lotName,
    //                     hammerPrice: winningBid.bidAmount
    //                 }
    //             ]
    //         });





    //         // Generate PDF
    //         const pdfResult = await generateInvoice(invoiceData);
    //         const invoiceUrl = `${process.env.BASE_URL}${pdfResult.relativePath}`;

    //         console.log("PDF saved:", pdfResult.filePath);
    //         console.log("PDF URL:", invoiceUrl);

    //         // Calculate totals
    //         const hammerPrice = Number(invoiceData.totalHammer || bidAmount);
    //         const taxAmount = Number(invoiceData.salesTaxTotal || 0);
    //         const totalAmount = Number(invoiceData.invoiceTotal || hammerPrice + taxAmount);

    //         // Save invoice in MongoDB
    //         const invoicePayload = {
    //             invoiceNumber,
    //             invoiceKey,
    //             auctionId,
    //             productId: productId || null,
    //             lotId: lotId || null,
    //             winnerId: userId,
    //             winningBidId: bidId,
    //             hammerPrice,
    //             taxAmount,
    //             totalAmount,
    //             invoiceDate,
    //             dueDate,
    //             invoiceUrl: pdfResult.relativePath,
    //             status: "GENERATED",
    //             invoiceData,
    //             invoiceurl: invoiceUrl

    //         };

    //         const savedInvoice =
    //             await invoiceRepository.createInvoice(invoicePayload);

    //         console.log("Invoice generated successfully:", invoiceNumber);

    //         return savedInvoice;

    //     } catch (error) {
    //         console.error("Create Winner Invoice Error:", error);
    //         throw error;
    //     }
    // }

    async createWinnerInvoice(result) {
        try {
            // 1. Get winner, auction and winning bid details
            const { user, auction, item, winningBid } = result;

            if (!user || !auction || !winningBid) {
                throw new Error("Winner, auction or winning bid details are missing");
            }

            // 2. Create a unique invoice key
            const invoiceKey = `${winningBid.auctionId}_${winningBid.productId || winningBid.lotId}`;

            // 3. Check whether invoice already exists
            const existingInvoice = await Invoice.findOne({ invoiceKey }).lean();

            if (existingInvoice) {
                return existingInvoice;
            }

            // 4. Fetch winner's billing address
            const billingAddress = await UserProfile.findOne({
                userId: user._id,
                addressFor: "Billing",
                isActive: true
            })
                .sort({ isPrimary: -1 })
                .lean();

            // 5. Generate invoice number
            const invoiceNumber = `VSB-${Date.now()}`;

            const invoiceDate = new Date();

            // Set due date to 7 days after invoice date
            const dueDate = new Date(invoiceDate);
            dueDate.setDate(dueDate.getDate() + 7);

            // 6. Prepare dynamic customer address
            const shipTo = [
                user.fullName,
                billingAddress?.addressLine1,
                billingAddress?.addressLine2,
                billingAddress?.locality,
                billingAddress?.pincode
            ]
                .filter(Boolean)
                .join("\n");

            // 7. Prepare description from Product or Lot
            const description = winningBid.productId
                ? item?.productName
                : item?.lotName;

            // 8. Prepare data according to invoice.js
            const invoiceData = buildInvoiceData({
                auction: {
                    invoiceNumber,
                    invoiceDate,
                    dueDate,

                    // These fields are not present in the schemas
                    // you previously shared.
                    clientNo: "-",
                    bidderNo: "-",

                    auctionDetails: auction.title,
                    shipTo,

                    // Company bank details
                    bank: {
                        beneficiary: process.env.BANK_BENEFICIARY,
                        accountName: process.env.BANK_ACCOUNT_NAME,
                        accountNumber: process.env.BANK_ACCOUNT_NUMBER,
                        sortCode: process.env.BANK_SORT_CODE,
                        international: process.env.BANK_INTERNATIONAL
                    }
                },

                // Dynamic customer details
                customer: {
                    telephone: billingAddress?.mobile || "",
                    email: user.email || ""
                },

                // Winning bid details
                lots: [
                    {
                        lotNumber: "-",
                        description: description || "Auction Item",
                        hammerPrice: winningBid.bidAmount
                    }
                ]
            });

            // 9. Generate PDF
            const pdfResult = await generateInvoice(invoiceData);

            // 10. Generate downloadable invoice URL
            const invoiceUrl =
                `${process.env.BASE_URL}${pdfResult.relativePath}`;

            // 11. Save invoice details in database
            const savedInvoice = await Invoice.create({
                invoiceNumber,
                invoiceKey,

                auctionId: winningBid.auctionId,
                productId: winningBid.productId || null,
                lotId: winningBid.lotId || null,

                winnerId: user._id,
                winningBidId: winningBid._id,

                hammerPrice: invoiceData.totalHammer,
                taxAmount: invoiceData.salesTaxTotal,
                totalAmount: invoiceData.invoiceTotal,

                invoiceDate,
                dueDate,

                invoiceUrl,
                invoiceData,

                status: "GENERATED"
            });

            return savedInvoice;

        } catch (error) {
            console.error("Create Winner Invoice Error:", error);
            throw error;
        }
    }

};

export default invoiceService;