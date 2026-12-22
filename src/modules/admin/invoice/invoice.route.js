import express from "express";
import userAuthenticate from "../../../middleware/user.authentication.js";

import {
    getUserInvoices,
    getInvoiceById,
    downloadInvoice
} from "./invoice.controller.js";

const invoiceRouter = express.Router();

// User invoice history
invoiceRouter.get("/history", userAuthenticate, getUserInvoices);

// Download a particular invoice
invoiceRouter.get("/:invoiceId/download", userAuthenticate, downloadInvoice);

// Get invoice details
invoiceRouter.get("/:invoiceId", userAuthenticate, getInvoiceById);

export default invoiceRouter;