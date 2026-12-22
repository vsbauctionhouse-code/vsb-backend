
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";

const LOGO_PATH = path.resolve("logo/VSB-LOGO.png");
const LOGO = fsSync.existsSync(LOGO_PATH)
    ? `data:image/png;base64,${fsSync.readFileSync(LOGO_PATH).toString("base64")}`
    : "";

const INVOICE_DIR = path.resolve(process.env.INVOICE_DIR || "assets/invoices");
const INVOICE_URL_PREFIX = "/invoices";

const RED = "#e32226";

const ADDRESS_LINES = [
    "Square One Mall, 3rd Floor,",
    `VSB Auction House, <span class="red">318-322</span>,`,
    "C-2, Saket District Centre,",
    "Saket, Delhi 110017"
];

/* ------------------------------- formatting ------------------------------ */

const escapeHtml = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const safeText = (value) => escapeHtml(value || "");

const formatCurrency = (value = 0) => new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
}).format(Number(value) || 0);

const formatPercent = (rate = 0) =>
    `${Math.round((Number(rate) || 0) * 10000) / 100}%`;

const formatDate = (value, withWeekday = false) => {
    const date = new Date(value);

    if (!value || Number.isNaN(date.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat("en-IN", {
        ...(withWeekday ? { weekday: "long" } : {}),
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata"
    }).format(date).replace(",", "");
};

const round2 = (n) =>
    Math.round((Number(n) + Number.EPSILON) * 100) / 100;


/* -------------------------------- template ------------------------------- */

const LOGO_SVG = `
<svg class="logo-mark" viewBox="0 0 132 118" aria-label="VSB Auction House">
    <polygon points="66,2 130,114 2,114" fill="#fff" stroke="#1d2a6b" stroke-width="1"/>
    <polygon points="66,12 120,110 12,110" fill="#ee7a2b"/>
    <polygon points="66,26 108,104 24,104" fill="#2a4a8f"/>
    <polygon points="66,36 100,100 32,100" fill="#c4432b"/>
    <circle cx="66" cy="68" r="22" fill="#f4f4f4"/>
    <circle cx="66" cy="68" r="17" fill="#fff" stroke="#ccc"/>
    <circle cx="66" cy="68" r="8" fill="#000"/>
</svg>
<div class="logo-vsb">VSB</div>
<div class="logo-sub">AUCTION HOUSE</div>`;

const WATERMARK = `
<div class="watermark">
    <svg class="wm-triangle" viewBox="0 0 132 118">
        <polygon points="66,2 130,114 2,114" fill="#fff" stroke="#1d2a6b"/>
        <polygon points="66,12 120,110 12,110" fill="#ee7a2b"/>
        <polygon points="66,26 108,104 24,104" fill="#2a4a8f"/>
        <polygon points="66,36 100,100 32,100" fill="#c4432b"/>
        <circle cx="66" cy="68" r="22" fill="#f4f4f4"/>
        <circle cx="66" cy="68" r="8" fill="#000"/>
    </svg>
    <div class="wm-vsb">VSB</div>
    <div class="wm-house">AUCTION HOUSE</div>
</div>`;

const INVOICE_STYLES = `
    * { box-sizing: border-box; }

    @page {
        size: A4;
        margin: 12mm 17mm 30mm;
    }

    body {
        margin: 0;
        font-family: "Times New Roman", Times, serif;
        color: #111;
        font-size: 15px;
        line-height: 1.35;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    .red {
        color: ${RED};
    }

    .watermark {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        overflow: hidden;
        z-index: -1;
        pointer-events: none;
    }

    .wm-triangle {
        position: absolute;
        left: 50%;
        top: 150px;
        width: 600px;
        transform: translateX(-50%);
        opacity: .045;
    }

    .wm-vsb {
        position: absolute;
        left: 0;
        right: 0;
        top: 520px;
        text-align: center;
        font: bold 170px/1 "Times New Roman", serif;
        color: ${RED};
        opacity: .06;
    }

    .wm-house {
        position: absolute;
        left: 0;
        right: 0;
        top: 730px;
        text-align: center;
        font: bold 64px/1 "Times New Roman", serif;
        letter-spacing: 2px;
        color: #000;
        opacity: .035;
        white-space: nowrap;
    }

    .logo {
        text-align: center;
    }

    .logo img {
        height: 130px;
    }

    .logo-mark {
        width: 132px;
        height: 118px;
        display: block;
        margin: 0 auto;
    }

    .logo-vsb {
        margin-top: -6px;
        font: bold 34px/1 "Times New Roman", serif;
        color: #e0262b;
    }

    .logo-sub {
        margin-top: 2px;
        font: bold 14px/1 "Times New Roman", serif;
    }

    .top {
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin: 56px 0 0 33px;
    }

    address {
        font-style: normal;
        font-size: 19px;
        line-height: 29px;
    }

    .doc-date {
        margin: 62px 0 0;
        font-size: 19px;
    }

    .meta p {
        margin: 0 0 4px;
        font-size: 19px;
        line-height: 24px;
        white-space: nowrap;
    }

    .meta .gap {
        margin-top: 26px;
    }

    .meta b {
        font-weight: 400;
    }

    .meta .v {
        margin-left: 6px;
        font-weight: 700;
        font-size: 17px;
    }

    h1.title {
        margin: 56px 0 0;
        font-size: 22px;
        font-weight: 400;
    }

    .auction-details {
        margin: 14px 0 0;
        font-size: 15px;
    }

    table.lots {
        width: 100%;
        margin-top: 36px;
        border-collapse: collapse;
        table-layout: fixed;
    }

    .lots th {
        font-weight: 400;
        font-size: 15px;
        text-align: left;
        vertical-align: top;
        padding: 0 0 6px;
        border-bottom: 1px solid #111;
        line-height: 1.15;
    }

    .lots th strong {
        font-size: 14px;
    }

    .lots td {
        padding: 6px 0;
        font-size: 14px;
        vertical-align: top;
        overflow-wrap: anywhere;
    }

    .lots tr {
        break-inside: avoid;
    }

    .lots .num {
        text-align: right;
        white-space: nowrap;
    }

    .lots .c-lot { width: 7%; }
    .lots .c-desc { width: 27%; }
    .lots .c-amt { width: 15%; }
    .lots .c-rate { width: 11%; }
    .lots .c-gst { width: 12%; }
    .lots .c-tot { width: 14%; }
    .lots .c-lt { width: 14%; }

    .lots tbody tr.lot-end td {
        padding-bottom: 12px;
    }

    .lots tfoot td {
        border-top: 1px solid #111;
        padding: 0;
        height: 1px;
    }

    .summary {
        display: flex;
        justify-content: space-between;
        margin-top: 18px;
        break-inside: avoid;
    }

    .ship-to {
        font-size: 15px;
        width: 40%;
        white-space: pre-line;
    }

    .totals {
        width: 52%;
        font-size: 18px;
        line-height: 21px;
    }

    .totals div {
        display: flex;
        justify-content: space-between;
        gap: 12px;
    }

    .totals .grand {
        font-weight: 700;
    }

    .totals dd,
    .totals dt {
        margin: 0;
    }

    .payment {
        break-before: page;
        padding-top: 28mm;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 14px;
        line-height: 1.5;
    }

    .payment p {
        margin: 0;
    }

    .payment .p2-title {
        font: bold 20px Arial, sans-serif;
        margin: 0 0 30px;
    }

    .payment .p2-sub {
        font: bold 17px Arial, sans-serif;
        margin: 0 0 14px;
    }

    .payment .small {
        margin-top: 40px;
        font-size: 10.5px;
        line-height: 1.2;
    }
`;


/* ------------------------------ invoice HTML ------------------------------ */

const metaLine = (label, value, cls = "") =>
    `<p class="${cls}">
        <b>${safeText(label)}</b>
        <span class="v">${safeText(value)}</span>
    </p>`;

const buildLotRows = (lots = []) =>
    lots.map((lot) =>
        lot.lines.map((line, index) => {
            const last = index === lot.lines.length - 1;

            return `
            <tr class="${last ? "lot-end" : ""}">
                <td>${index === 0 ? safeText(lot.lotNumber) : ""}</td>
                <td>${safeText(line.description)}</td>
                <td class="num">${formatCurrency(line.amount)}</td>
                <td class="num">${formatPercent(line.taxRate)}</td>
                <td class="num">${formatCurrency(line.gst)}</td>
                <td class="num">${formatCurrency(line.total)}</td>
                <td class="num">${last ? formatCurrency(lot.lotTotal) : ""}</td>
            </tr>`;
        }).join("")
    ).join("");

const getInvoiceHtml = (data) => {
    const {
        invoiceNumber,
        invoiceDate,
        clientNo,
        bidderNo,
        telephone,
        email,
        auctionDetails,
        lots = [],
        shipTo,
        dueDate,
        totalHammer = 0,
        salesTaxTotal = 0,
        invoiceTotal = 0,
        bank = {}
    } = data;

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>VSB Auction House Invoice ${safeText(invoiceNumber)}</title>
<style>${INVOICE_STYLES}</style>
</head>

<body>

${WATERMARK}

<div class="logo">
    ${LOGO ? `<img src="${LOGO}" alt="VSB Auction House">` : LOGO_SVG}
</div>

<div class="top">
    <div>
        <address>${ADDRESS_LINES.join("<br>")}</address>
        <p class="doc-date">${safeText(formatDate(invoiceDate, true))}</p>
    </div>

    <div class="meta">
        <p style="margin:0">
            <b>Client no:</b>
            <span class="v">${safeText(clientNo)}</span>
        </p>

        <p style="margin:0 0 8px">
            <b>(Please quote in all correspondence)</b>
        </p>

        ${metaLine("Invoice no:", invoiceNumber)}
        ${metaLine("Invoice date:", formatDate(invoiceDate))}
        ${metaLine("Bidder no:", bidderNo)}
        ${metaLine("Telephone:", telephone, "gap")}
        ${metaLine("Email:", email)}
    </div>
</div>

<h1 class="title">INVOICE</h1>

<p class="auction-details">
    Auction details: ${safeText(auctionDetails)}
</p>

<table class="lots">

    <thead>
        <tr>
            <th class="c-lot">Lot</th>
            <th class="c-desc">Description</th>
            <th class="c-amt num">Amount INR</th>
            <th class="c-rate num">Sales Tax<br><strong>rate</strong></th>
            <th class="c-gst num">GST<br><strong>INR</strong></th>
            <th class="c-tot num">Total INR</th>
            <th class="c-lt num">Lot total INR</th>
        </tr>
    </thead>

    <tbody>
        ${buildLotRows(lots)}
    </tbody>

    <tfoot>
        <tr>
            <td colspan="7"></td>
        </tr>
    </tfoot>

</table>

<div class="summary">

    <div class="ship-to">
        Ship to: ${safeText(shipTo)}
    </div>

    <dl class="totals">

        <div>
            <dt>Total hammer price</dt>
            <dd>${formatCurrency(totalHammer)}</dd>
        </div>

        <div>
            <dt>Sales Tax total</dt>
            <dd>${formatCurrency(salesTaxTotal)}</dd>
        </div>

        <div class="grand">
            <dt>Invoice total</dt>
            <dd>${formatCurrency(invoiceTotal)}</dd>
        </div>

        <div>
            <dt>Due date</dt>
            <dd>${safeText(formatDate(dueDate))}</dd>
        </div>

    </dl>

</div>

<section class="payment">

    <h2 class="p2-title">
        INVOICE : ${safeText(invoiceNumber)}
    </h2>

    <h3 class="p2-sub">Payment Details</h3>

    <p><strong>Bank Transfer</strong></p>

    <p>
        Please quote your Invoice Number on all transfers to:
    </p>

    <p>
        <strong>${safeText(bank.beneficiary || "VSB Studio")}</strong>
    </p>

    <p>
        Account name:
        <strong>${safeText(bank.accountName || "VSB Auction House")}</strong>
    </p>

    <p>
        Account number: ${safeText(bank.accountNumber)}
    </p>

    <p>
        Sort code: ${safeText(bank.sortCode)}
    </p>

    <p>
        International transfer: ${safeText(bank.international)}
    </p>

    <p class="small">
        If you have received your invoice by email it is recommended
        you verify the bank details shown by viewing our online catalogue
        for the sale which includes the information.
    </p>

</section>

</body>
</html>`;
};


/* ------------------------------- PDF footer ------------------------------- */

const FOOTER_TEMPLATE = `
<div style="
    width:100%;
    font-family:'Times New Roman',serif;
    font-size:13px;
    line-height:20px;
    text-align:center;
    padding:0 17mm;
    position:relative;
    -webkit-print-color-adjust:exact;
">

    Square One Mall, 3rd Floor,
    VSB Auction House,
    <span style="color:${RED}">318-322</span>,<br>

    C-2, Saket District Centre,
    Saket, Delhi 110017

    <span style="
        position:absolute;
        right:17mm;
        bottom:0;
        font-family:Arial,sans-serif;
        font-size:8px;
    ">
        Page <span class="pageNumber"></span>
        of <span class="totalPages"></span>
    </span>

</div>`;


/* --------------------------- invoice data builders ------------------------ */

// GST rate is configurable through environment variables.
// Default GST rate is 18%.
const DEFAULT_TAX_RATE = Number(process.env.VSB_TAX_RATE ?? 0.18);

const buildLine = (description, amount, taxRate) => {
    const gst = round2(amount * taxRate);

    return {
        description,
        amount: round2(amount),
        taxRate,
        gst,
        total: round2(amount + gst)
    };
};

/**
 * auction:
 * {
 *   invoiceNumber,
 *   invoiceDate,
 *   dueDate,
 *   clientNo,
 *   bidderNo,
 *   auctionDetails,
 *   shipTo,
 *   bank
 * }
 *
 * customer:
 * {
 *   telephone,
 *   email
 * }
 *
 * lots:
 * [
 *   {
 *     lotNumber,
 *     description,
 *     hammerPrice,
 *     taxRate?
 *   }
 * ]
 */

export const buildInvoiceData = ({
    auction,
    customer = {},
    lots = []
}) => {

    const builtLots = lots.map((lot) => {

        const taxRate = lot.taxRate ?? DEFAULT_TAX_RATE;

        const hammer = Number(lot.hammerPrice) || 0;

        const line = buildLine(
            lot.description,
            hammer,
            taxRate
        );

        return {
            lotNumber: lot.lotNumber,
            hammer,
            gst: line.gst,
            lines: [line],
            lotTotal: line.total
        };
    });

    const sum = (key) =>
        round2(
            builtLots.reduce(
                (acc, lot) => acc + lot[key],
                0
            )
        );

    return {
        invoiceNumber: auction.invoiceNumber,
        invoiceDate: auction.invoiceDate,
        dueDate: auction.dueDate,

        clientNo: auction.clientNo,
        bidderNo: auction.bidderNo,

        auctionDetails: auction.auctionDetails,
        shipTo: auction.shipTo,

        bank: auction.bank,

        telephone: customer.telephone,
        email: customer.email,

        lots: builtLots,

        totalHammer: sum("hammer"),
        salesTaxTotal: sum("gst"),
        invoiceTotal: sum("lotTotal")
    };
};


/* -------------------------------- generator ------------------------------- */

let browserPromise = null;

const getBrowser = () => {

    if (!browserPromise) {

        browserPromise = puppeteer
            .launch({
                headless: true,
                args: [
                    "--no-sandbox",
                    "--disable-setuid-sandbox"
                ]
            })
            .then((browser) => {

                browser.on("disconnected", () => {
                    browserPromise = null;
                });

                return browser;
            })
            .catch((error) => {

                browserPromise = null;

                throw error;
            });
    }

    return browserPromise;
};


const renderPdf = async (html) => {

    const browser = await getBrowser();

    const page = await browser.newPage();

    try {

        await page.setContent(html, {
            waitUntil: "load",
            timeout: 30000
        });

        return await page.pdf({
            format: "A4",
            printBackground: true,
            preferCSSPageSize: true,
            displayHeaderFooter: true,
            headerTemplate: "<span></span>",
            footerTemplate: FOOTER_TEMPLATE
        });

    } finally {

        await page.close();
    }
};


/* ------------------------------ validation -------------------------------- */

const validateInvoiceData = (data) => {

    if (!data?.invoiceNumber) {
        throw new Error("Invoice number is required");
    }

    if (!Array.isArray(data.lots) || !data.lots.length) {
        throw new Error("At least one lot is required");
    }

    [
        "totalHammer",
        "salesTaxTotal",
        "invoiceTotal"
    ].forEach((field) => {

        if (
            !Number.isFinite(Number(data[field])) ||
            Number(data[field]) < 0
        ) {
            throw new Error(`Invalid ${field}`);
        }
    });
};


/* ---------------------------- create invoice PDF -------------------------- */

const createInvoiceFile = async (data) => {

    validateInvoiceData(data);

    // Make invoice number safe for the file name.
    const safeNumber = String(data.invoiceNumber)
        .replace(/[^A-Za-z0-9_-]/g, "_");

    const fileName = `invoice_${safeNumber}.pdf`;

    const filePath = path.join(INVOICE_DIR, fileName);

    const pdfBuffer = await renderPdf(
        getInvoiceHtml(data)
    );

    // Create invoice directory if it does not exist.
    await fs.mkdir(INVOICE_DIR, {
        recursive: true
    });

    // Write to a temporary file first.
    const tempPath =
        `${filePath}.${process.pid}.${Date.now()}.tmp`;

    await fs.writeFile(tempPath, pdfBuffer);

    // Rename temporary file to final PDF.
    await fs.rename(tempPath, filePath);

    return {
        fileName,
        filePath,
        relativePath: `${INVOICE_URL_PREFIX}/${fileName}`
    };
};


/* -------------------------- generate invoice ------------------------------- */

// Prevent duplicate simultaneous generation for the same invoice.
const inFlight = new Map();

export const generateInvoice = (data) => {

    const key = String(data?.invoiceNumber);

    if (!inFlight.has(key)) {

        inFlight.set(
            key,

            createInvoiceFile(data)
                .catch((error) => {
                    throw new Error(
                        `Invoice generation failed: ${error.message}`
                    );
                })
                .finally(() => {
                    inFlight.delete(key);
                })
        );
    }

    return inFlight.get(key);
};


/* --------------------------- check invoice file ---------------------------- */

export const invoiceFileExists = async (relativePath) => {

    if (!relativePath?.startsWith(`${INVOICE_URL_PREFIX}/`)) {
        return false;
    }

    const filePath = path.join(
        INVOICE_DIR,
        path.basename(relativePath)
    );

    return fs.access(filePath)
        .then(() => true)
        .catch(() => false);
};