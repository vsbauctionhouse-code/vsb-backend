import baseError from "../../../error/base.error.js";
import auctionRepository from './auction.repository.js';

class auctionService{

    async auctionList(req){
        try {
            const auctions = await auctionRepository.auctionList(req);
            return auctions;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async auctionProducts(req){
        try {
            const products = await auctionRepository.auctionProducts(req);
            return products;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

     async auctionProductsWeb(req) {
        try {
            const products = await auctionRepository.auctionProductsWeb(req);
            return products;
        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async auctionLots(req){
        try {
            const lots = await auctionRepository.auctionLots(req);
            return lots;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    
    async auctionLotsWeb(req) {
        try {
            const lots = await auctionRepository.auctionLotWeb(req);
            return lots;
        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async productDetails(req){
        try {
            const details = await auctionRepository.productDetails(req);
            return details;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    
    async productDetailsWeb(req) {
        try {

            const details = await auctionRepository.productDetailsWeb(req
            );
            return details;

        } catch (error) {

            throw new baseError(500, error.message);

        }
    }

    async lotDetails(req){
        try {
            const details = await auctionRepository.lotDetails(req);
            return details; 
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async webLotDetails(req) {
        try {
            const details = await auctionRepository.webLotDetails(req);
            return details;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

}

export default new auctionService();