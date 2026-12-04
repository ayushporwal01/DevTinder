const express = require("express");
const router = express.Router();
const userAuth = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

const mongoose = require("mongoose");

router.post("/request/send/:status/:toUserId", userAuth, async (req, res) => {
  try {
    const fromUserId = req.user._id;
    const toUserId = req.params.toUserId;
    const status = req.params.status;

    const allowedStatus = ["interested", "ignored"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Invalid status type: " + status,
      });
    }

    //Validate Id
    if (!mongoose.isValidObjectId(toUserId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const toUser = await User.findById(toUserId);

    if (!toUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const existingConnectionRequest = await ConnectionRequest.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    });

    if (existingConnectionRequest) {
      return res
        .status(400)
        .json({ message: "Connection Request Already Sent!" });
    }

    const connectionRequest = new ConnectionRequest({
      fromUserId,
      toUserId,
      status,
    });

    const data = await connectionRequest.save();

    res.json({
      message: "Sending a connection request...",
      data,
    });
  } catch (err) {
    // Return JSON errors consistently across request routes
    return res.status(400).json({
      message: err.message,
    });
  }
});

router.post(
  "/request/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const loggedInUser = req.user;
      const { status, requestId } = req.params;

      const allowedFields = ["accepted", "rejected"];
      // Early return prevents falling through to the DB query after sending an error
      if (!allowedFields.includes(status)) {
        return res.status(400).json({ message: "Status not allowed" });
      }

      // Guard against malformed ObjectIds before querying MongoDB
      if (!mongoose.isValidObjectId(requestId)) {
        return res.status(400).json({
          message: "Invalid request ID",
        });
      }

      const connectionRequest = await ConnectionRequest.findOne({
        _id: requestId,
        toUserId: loggedInUser._id,
        status: "interested",
      });

      // Early return prevents null dereference on connectionRequest.status below
      if (!connectionRequest) {
        return res
          .status(404)
          .json({ message: "Connection request not found" });
      }

      connectionRequest.status = status;

      const data = await connectionRequest.save();

      res.json({ message: "Connection request " + status, data });
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
  },
);

module.exports = router;
