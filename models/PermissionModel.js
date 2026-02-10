const mongoose = require('mongoose');

const PermissionSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true
    },  
    status: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const Permission = mongoose.model('Permission', PermissionSchema);
module.exports = Permission;   