const mongoose = require("mongoose");

const AdminNotificationSchema = new mongoose.Schema(
  {
    admin_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    title: {
      type: String,
    },
    meta: {
      type: Object,
    },
    read: {
      type: Boolean,
      default: false,
    },
    notification_type: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);

const AdminNotification = mongoose.model(
  "Admin_Notification",
  AdminNotificationSchema
);
module.exports = AdminNotification;
