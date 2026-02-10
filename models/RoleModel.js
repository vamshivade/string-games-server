const mongoose = require('mongoose');

const RoleSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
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
const Role = mongoose.model('Role', RoleSchema);
module.exports = Role;   