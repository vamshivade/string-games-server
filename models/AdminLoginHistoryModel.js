const mongoose = require('mongoose');

const AdminLoginHistroySchema = new mongoose.Schema({
    admin_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin',
    },
    browser: {
        type: String,
    },
    ip_address: {
        type: String,
    },
    app_type: {
        type: String,
    },
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const Admin_Login_Histroy = mongoose.model('Admin_Login_Histroy', AdminLoginHistroySchema);
module.exports = Admin_Login_Histroy;  