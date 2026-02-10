const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const PageSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name Must Be Required.'],
        unique: true
    },
    slug: {
        type: String,
        required: true,
    },
    template_name: {
        type: String,
    },
    secs: {
        type: Object,
    },
    is_default: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
PageSchema.pre('/^find/', async function (next) {
    //  this point current queryStr
    this.find({ status: { $ne: false } });
    next();
});

PageSchema.pre('save', async function (next) {
    next();
});
const Page = mongoose.model('Page', PageSchema);
module.exports = Page;
