import express from "express";
import fileUpload from "express-fileupload";
import httpContext from "express-http-context";
import http from "http";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

// import dns from 'dns';

// dns.setServers(['8.8.8.8', '1.1.1.1']);

import { connectDB } from "./config/db.config.js";
import { PORT } from "./config/server.config.js";
import { initSocket } from "../socket/socket.js";

// importing routers
import { adminRouter, userRouter } from "./routes/index.js";

//importing cron job
import "./utils/auction.scheduler.js";
const assetsFolder = path.join(process.cwd(), "public");

const app = express();
const server = http.createServer(app);

import {depositWebhook} from "../src/modules/user/bid/bid.routes.js";
import { buyNowWebHook } from "./modules/user/buyNow/buyNow.routes.js";

app.use("/webhook",depositWebhook);
app.use("/webhook",buyNowWebHook);

app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(cors());
// Connect DB
await connectDB();

/**
 * CORS
 */
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,DELETE,OPTIONS,PATCH"
    );
    res.header(
        "Access-Control-Allow-Headers",
        "Origin, X-Requested-With, Authorization, Content-Type, Accept"
    );

    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }

    next();
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());
app.use(httpContext.middleware);
app.use(express.static(assetsFolder));
app.use("/invoices",express.static(path.join(process.cwd(), "assets", "invoices")));
// Test route
app.get("/", (req, res) => {
    res.status(200).send("VSB Backend working");
});

// Routes
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
});

// Initialize socket
initSocket(server);

// Start server
server.listen(PORT, () => {
    console.log(`Server listening at port: ${PORT}`);
});