const mongoose = require('mongoose');

const BannerSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    description: {
        type: String,
    },  
    image: {
        type: String,
    },
    url: {
        type: String,
    },
    status: {
        type: Boolean,
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
const Banner = mongoose.model('Banner', BannerSchema);
module.exports = Banner;   