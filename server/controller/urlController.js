const urlModel = require("../db/models/url");
const hashAlgo=require("../utils/Base62Algo");
const BASE_URL = "http://localhost:4000/api/";
const {client} = require("../db/redisConnection");
const {getNextId} = require("../utils/getnextId");
const SHORT_URL_LENGTH = 6;
const generateShortUrl = (id) => {
    return hashAlgo.encode(id).padStart(SHORT_URL_LENGTH, "0");
}
exports.createShortUrl = async (req, res) => {
    try {
        const { originalUrl } = req.body;
        if (!originalUrl) {
            return res.status(400).json({ error: "Original URL is required" });
        }
        const existingUrl = await urlModel.findOne({ originalUrl: originalUrl });
        if (existingUrl) {
            return res.status(200).json({ shortUrl: existingUrl.shortUrl });
        }
         // Generate a random ID for the short URL
        const nextId = await getNextId();
        const shortUrl = hashAlgo.encode(nextId).padStart(SHORT_URL_LENGTH, "0");
        const urlDoc = await urlModel.create({ originalUrl: originalUrl, shortUrl: shortUrl });
        return res.status(200).json({ shortUrl: BASE_URL+urlDoc.shortUrl });
    } catch (error) {
        console.error("Error creating short URL:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.getOriginalUrl = async (req, res) => {
    try {
        const { shortUrl } = req.params;
        if (!shortUrl) {
            return res.status(400).json({ error: "Short URL is required" });
        }
        if(await client.exists(shortUrl)){
            console.log("Cache hit");
            const cachedUrl = await client.get(shortUrl);
            return res.redirect(cachedUrl);
        }
        console.log("Cache miss");
        const urlDoc = await urlModel.findOne({ shortUrl: shortUrl });
        if (!urlDoc) {
            return res.status(404).json({ error: "Short URL not found" });
        }
        await client.set(shortUrl, urlDoc.originalUrl, { EX: 3600 }); // Cache for 1 hour
        return res.redirect(urlDoc.originalUrl);
    } catch (error) {
        console.error("Error retrieving original URL:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

exports.deleteShortUrl = async (req, res) => {
    try {
        const { shortUrl } = req.params;
        const urlDoc = await urlModel.findOneAndDelete({ shortUrl: shortUrl });
        if (!urlDoc) {
            return res.status(404).json({ error: "Short URL not found" });
        }
        return res.status(200).json({ message: "Short URL deleted successfully" });
    } catch (error) {
        console.error("Error deleting short URL:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

exports.clicksIncrement = async (req, res) => {
    try {
        const { shortUrl } = req.params;
        const urlDoc = await urlModel.findOne({ shortUrl: shortUrl });
        if (!urlDoc) {
            return res.status(404).json({ error: "Short URL not found" });
        }
        urlDoc.clicks += 1;
        await urlDoc.save();
        return res.status(200).json({ message: "Click count incremented" });
    } catch (error) {
        console.error("Error incrementing click count:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};

exports.getUrlStats = async (req, res) => {
    try {
        const { shortUrl } = req.params;
        if(!shortUrl){
            return res.status(400).json({ error: "Short URL is required" });
        }
        if(await client.exists(shortUrl)){
            const cachedUrl = await client.get(shortUrl);
            const urlDoc = await urlModel.findOne({originalUrl: cachedUrl});
            urlDoc.clicks += 1;
            await urlDoc.save();
            return res.status(200).json({ urlDoc });
        }
    
        const urlDoc = await urlModel.findOne({ shortUrl: shortUrl });
        if (!urlDoc) {
            return res.status(404).json({ error: "Short URL not found" });
        }
        return res.status(200).json({ originalUrl: urlDoc.originalUrl, clicks: urlDoc.clicks });
    } catch (error) {
        console.error("Error retrieving URL stats:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
};