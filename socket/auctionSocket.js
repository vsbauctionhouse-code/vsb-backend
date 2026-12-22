import bidService from ".././src/modules/user/bid/bid.service.js";
let userMap = {};
export default function auctionSocket(io, socket) {

  // socket.on("getCurrentBid", async (data, callback) => {

  //    try {
  //       console.log("getCurrentBid");
  //       const { auctionId, productId, lotId } = data;

  //       const currentBid = await bidService.highestbid({
  //          auctionId,
  //          productId: productId || null,
  //          lotId: lotId || null
  //       });
  //       console.log("current on socket",currentBid);
  //       callback({
  //          status: 200,
  //          currentBid
  //       });

  //    } catch (error) {

  //       callback({
  //          status: 500,
  //          message: "Internal Server Error"
  //       });

  //    }

  // });

  socket.on("joinBidRoom", (data) => {
    const { auctionId, productId, lotId } = data;

    //  create unique room
    const roomId = `bid_${auctionId}_${productId || "null"}_${lotId || "null"}`;

    socket.join(roomId);

    console.log(`User ${socket.id} joined ${roomId}`);

    socket.emit("joinedBidRoom", {
      status: 200,
      roomId
    });
  });


}