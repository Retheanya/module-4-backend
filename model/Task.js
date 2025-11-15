const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  eid: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: true
  },

    userEmail: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model("Task", TaskSchema);
