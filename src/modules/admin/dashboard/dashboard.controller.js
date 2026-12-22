import dashboardService from "./dashboard.service.js";
import response from "../../../utils/response.js";
import dashboardRepository from "./dashboard.repository.js";
const BASE_URL = process.env.BASE_URL;

export async function countData(req, resp) {
    try {
        const countData = await dashboardService.countData();
        return resp.status(200).json(
            response(200, "count data", countData)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function recentData(req, resp) {
    try {
        const recentData = await dashboardRepository.recentData();
        const formattedResponse = {
            sellRequest: recentData.sellRequest.map((r) => {
                return {
                    ...r,
                    photos: r.photos.map((img) => BASE_URL + img)
                }
            }),
            soldProduct: recentData.soldProduct.map((p) => {
                return {
                    ...p,
                    productId: p.productId.map((pro) => {
                        return {
                            ...pro,
                            productPhotos: pro.productPhotos.map((img) => BASE_URL + img)
                        }
                    })
                }
            })

        }
        return resp.status(200).json(
            response(200, "recent data", formattedResponse)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function recentLiveAuction(req,resp){
    try {
        const liveAuction = await dashboardService.recentLiveAuction();
        const formattedResponse = liveAuction.map((a)=>{
            return{
                ...a,
                auctionImage:BASE_URL+a.auctionImage,
                productId:undefined,
                lotId:undefined
            }
        })
        return resp.status(200).json(
            response(200,"recent live auction",formattedResponse)
        )
    } catch (error) {
        console.log(error)
         return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function bidsOnAuction(req,resp){
    try {
        const bids = await dashboardService.bidsOnAuction();
        return resp.status(200).json(
            response(200,"bids on acutions",bids)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )
    }
}

export async function auctionRevenue(req,resp){
    try {
        const revenue = await dashboardService.auctionRevenue();
        return resp.status(200).json(
            response(200,"revenue on auction",revenue)
        )
    } catch (error) {
        return resp.status(500).json(
            response(500, error.message || "Internal Server Error")
        )    
    }
}