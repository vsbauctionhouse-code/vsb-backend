import mongoose from "mongoose";
import path from "path";
import fs from "fs/promises";
import httpContext from "express-http-context";

import invoiceRepository from "./invoice.repository.js";
import response from "../../../utils/response.js";

const invoiceController = {

    // USER: Invoice history
    async getUserInvoices(req, resp) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const userId = loginDetails?.loginId;

            if (!userId) {
                return resp.status(401).json(
                    response(401, "User authentication required")
                );
            }

            const page = Math.max(1, Number(req.query.page) || 1);
            const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
            const skip = (page - 1) * limit;

            const [invoices, totalRecords] = await Promise.all([
                invoiceRepository.getUserInvoices(userId, skip, limit),
                invoiceRepository.countUserInvoices(userId)
            ]);

            return resp.status(200).json(
                response(200, "Invoice history fetched successfully", {
                    data: invoices,
                    pagination: {
                        currentPage: page,
                        limit,
                        totalRecords,
                        totalPages: Math.ceil(totalRecords / limit)
                    }
                })
            );

        } catch (error) {
            console.error("Get User Invoices Error:", error);

            return resp.status(500).json(
                response(500, error.message || "Internal Server Error")
            );
        }
    },


    // USER: Invoice details
    async getInvoiceById(req, resp) {
        try {
            const { invoiceId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
                return resp.status(400).json(
                    response(400, "Invalid invoice ID")
                );
            }

            const userId = httpContext.get("loginDetails")?.loginId;

            if (!userId) {
                return resp.status(401).json(
                    response(401, "User authentication required")
                );
            }

            const invoice = await invoiceRepository.findUserInvoiceById(
                invoiceId,
                userId
            );

            if (!invoice) {
                return resp.status(404).json(
                    response(404, "Invoice not found")
                );
            }

            return resp.status(200).json(
                response(200, "Invoice details fetched successfully", invoice)
            );

        } catch (error) {
            console.error("Get Invoice Details Error:", error);

            return resp.status(500).json(
                response(500, error.message || "Internal Server Error")
            );
        }
    },


    // USER: Download invoice PDF
    async downloadInvoice(req, resp) {
        try {
            const { invoiceId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
                return resp.status(400).json(
                    response(400, "Invalid invoice ID")
                );
            }

            const userId = httpContext.get("loginDetails")?.loginId;

            if (!userId) {
                return resp.status(401).json(
                    response(401, "User authentication required")
                );
            }

            // Check invoice ownership
            const invoice = await invoiceRepository.findUserInvoiceById(
                invoiceId,
                userId
            );

            if (!invoice) {
                return resp.status(404).json(
                    response(404, "Invoice not found")
                );
            }

            if (!invoice.invoiceUrl) {
                return resp.status(404).json(
                    response(404, "Invoice PDF path not found")
                );
            }

            // Get only the filename from the saved invoice URL
            const fileName = path.basename(
                invoice.invoiceUrl.split("?")[0]
            );

            if (!fileName.startsWith("invoice_") || !fileName.endsWith(".pdf")) {
                return resp.status(400).json(
                    response(400, "Invalid invoice file")
                );
            }

            const invoiceDirectory = path.resolve("assets/invoices");
            const filePath = path.join(invoiceDirectory, fileName);

            try {
                await fs.access(filePath);
            } catch {
                return resp.status(404).json(
                    response(404, "Invoice PDF file not found")
                );
            }

            return resp.download(filePath, fileName, (error) => {
                if (error && !resp.headersSent) {
                    console.error("Invoice Download Error:", error);

                    resp.status(500).json(
                        response(500, "Unable to download invoice")
                    );
                }
            });

        } catch (error) {
            console.error("Download Invoice Error:", error);

            if (!resp.headersSent) {
                return resp.status(500).json(
                    response(500, error.message || "Internal Server Error")
                );
            }
        }
    }

};

export default invoiceController;