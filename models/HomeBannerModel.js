const mongoose = require('mongoose');

const HomeBannerSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    description: {
        type: String,
    },  
    image: {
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
const Home_Banner = mongoose.model('Home_Banner', HomeBannerSchema);
module.exports = Home_Banner; 