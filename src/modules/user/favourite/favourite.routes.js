import userAuthenticate from "../../../middleware/user.authentication.js";
import { addFavourite, deleteFavourite ,userFavourites } from "./favourite.controller.js";
import express from "express";
const favouriteRouter = express.Router();

favouriteRouter.post("/add-favourite",userAuthenticate,addFavourite);
favouriteRouter.post("/remove-favourite",userAuthenticate,deleteFavourite);
favouriteRouter.get("/favourite-products",userAuthenticate,userFavourites);

export default favouriteRouter;