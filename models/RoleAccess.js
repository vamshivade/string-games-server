const mongoose = require('mongoose');

const RoleAccessSchema = new mongoose.Schema({
    permission_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Permission',
    },
    role_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role',
    },
    create: {
        type: Boolean,
        default: false,
    },
    read: {
        type: Boolean,
        default: false,
    },
    edit: {
        type: Boolean,
        default: false,
    },
    delete: {
        type: Boolean,
        default: false,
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
const RoleAccess = mongoose.model('Role_Access', RoleAccessSchema);
module.exports = RoleAccess;   