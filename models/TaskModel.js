const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  TaskName: { type: String, default: null},
  Subtask: { type: String, default: null},
  Description: { type: String, default: null },
  sitelink: { type: String, default: null },
  taskImage: { type: String, default: null },
  Siteimg: { type: String, default: null },
  RewardPoints: { type: Number, default: null },
  TaskStatus: { type: String, default: "Active" },
  AdTimer_InMinutes: {
    type: Number,
    default: 0,
  },
  adcount: {
    type: Number,
    default: 0
  }
});

const AlltaskSchema = new mongoose.Schema(
  {
    Tasks: [taskSchema],
    Token_Id: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    Status: {
      type: String,
      default: "Active",
    },
  },
  {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);
const TaskData = mongoose.model("Task_Data", AlltaskSchema);
module.exports = TaskData;
