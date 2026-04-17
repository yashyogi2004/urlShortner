const mongoose =require("mongoose");

const countSchema = new mongoose.Schema({

    name: { type: String, required: true },
    count: { type: Number, default: 0 }
});


module.exports = mongoose.model("Count", countSchema);