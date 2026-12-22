import Invoice from "./invoice.model.js";

const invoiceRepository = {

    // Check whether an invoice already exists
    async findByInvoiceKey(invoiceKey) {
        return await Invoice.findOne({ invoiceKey }).lean();
    },

    // Save a new invoice
    async createInvoice(payload) {
        const invoice = await Invoice.create(payload);
        return invoice;
    },

    async findUserInvoiceById(invoiceId, userId) {
    return await Invoice.findOne({
        _id: invoiceId,
        winnerId: userId
    })
        .populate("auctionId", "title")
        .populate("productId", "productName")
        .populate("lotId", "lotName")
        .lean();
},

    // Find invoice by ID
    async findById(invoiceId) {
        return await Invoice.findById(invoiceId)
            .populate("auctionId", "title")
            .populate("productId", "productName")
            .populate("lotId", "lotName")
            .populate("winnerId", "fullName email")
            .lean();
    },

    // Get invoice history for a particular user
    async getUserInvoices(userId, skip, limit) {
        return await Invoice.find({ winnerId: userId })
            .populate("auctionId", "title")
            .populate("productId", "productName")
            .populate("lotId", "lotName")
            .sort({ invoiceDate: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
    },

    // Get all invoices for admin
    async getAllInvoices(filter, skip, limit) {
        return await Invoice.find(filter)
            .populate("auctionId", "title")
            .populate("productId", "productName")
            .populate("lotId", "lotName")
            .populate("winnerId", "fullName email")
            .sort({ invoiceDate: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
    },

    // Count user invoices
    async countUserInvoices(userId) {
        return await Invoice.countDocuments({ winnerId: userId });
    },

    // Count all invoices matching admin filters
    async countAllInvoices(filter) {
        return await Invoice.countDocuments(filter);
    }
};

export default invoiceRepository;