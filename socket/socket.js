import { Server } from "socket.io";
import auctionSocket from "./auctionSocket.js";
import bidService from "../src/modules/admin/bid/bid.service.js";
let io;

export const initSocket = (server) => {

   io = new Server(server, {
      cors: {
         origin: "*",
         methods: ["GET", "POST"],
         credentials: true
      }
   });

   io.on("connection", (socket) => {

      console.log("User connected:", socket.id);

      // register auction socket events
      auctionSocket(io, socket);


      //for bidding data on admin

      socket.on("joinAdmin", () => {
         socket.join("admin_bids");
         console.log("admin joined the room");
      });

      socket.on("getAllBids", async (query, callback) => {
         try {
            const bids = await bidService.allBidsOnProductByAuction(query);

            callback({
               status: 200,
               message: "list of bids",
               data: bids,
            });
         } catch (error) {
            callback({
               status: 500,
               message: error.message || "Internal Server Error",
            });
         }
      });
      socket.on("disconnect", () => {
         console.log("User disconnected:", socket.id);
      });

   });
   console.log("Socket.IO ready to connect")

};

// function to access io anywhere
export const getIO = () => {

   if (!io) {
      throw new Error("Socket.io not initialized");
   }

   return io;

};