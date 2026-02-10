const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { fsync } = require('fs');
const {addMinutes}= require("date-fns");

const AdminSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name must be required.'],
    },
    email: {
        type: String,
        required: [true, 'Email must be required.'],
        unique: true,
        lowercase: true,
    },
    username: {
        type: String,
        required: [true, 'Username must be required.'],
        unique: true,
        lowercase: true,
    },
    image: {
        type: String,
    },
    resetToken: {
        type: String,
        required: false,
    },
    password: {
        type: String,
        required: [true, 'Password must be required.'],
        minlength: 8,
        select: false,
    },
    confirm_password: {
        type: String,
        required: [true, 'Confirm Password must be required.'],
        validate: {
            validator: function (el) {
                return el === this.password
            }
        },
        message: 'Password not same as your current password'
    },
    role_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role',
    },
    status: {
        type: Boolean,
        default: true,
        select: true
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
}, {
    id: false,
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});


AdminSchema.pre('/^find/', async function (next) {
    //  this point current queryStr
    this.find({ status: { $ne: false } });
    next();
});


AdminSchema.pre('save', async function (next) {
    // only run this function if password was actually changed
    if (!this.isModified('password')) return next();
    //Hash the password with cost of 12
    this.password = await bcrypt.hash(this.password, 12)
    this.confirm_password = undefined;
    //Delete passwordConfirm field
    this.passwordChangedAt = Date.now() - 1000;
    next();
});

/* Check Candidate Password */
AdminSchema.methods.correctPassword = async function (candidatePassword, UserPassword) {
    return await bcrypt.compare(candidatePassword, UserPassword);
}

/* change password after */
AdminSchema.methods.changedPasswordAfter = async function (JWTTimestamp) {
    if (this.passwordChangedAt) {
        const changedTimeStamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);

        return changedTimeStamp < JWTTimestamp;
    }
    return false;
}
AdminSchema.methods.createPasswordResetToken = async function () {
    // generate and Hash Password    Token
    const resetToken = crypto.randomBytes(32).toString('hex');
    // Hash token and set to reset password token field
    this.passwordResetToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex')
    // Set Expire
    this.passwordResetExpires = addMinutes(new Date(), 5);

    return resetToken;
}
const Admin = mongoose.model('Admin', AdminSchema);

module.exports = Admin;


