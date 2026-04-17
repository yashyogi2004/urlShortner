const countModel = require("../db/models/count");

async function getNextId() {
    try {
        const countDoc = await countModel.findOneAndUpdate(
            { name: "urlCount" },
            { $inc: { count: 1 } },
            { new: true, upsert: true }
        );
        return countDoc._id; // Return the unique ID for the new URL
    } catch (error) {
        console.error("Error getting next ID:", error);
        throw error;
    }
}
module.exports = { getNextId };