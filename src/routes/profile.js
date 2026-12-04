const express = require("express");
const router = express.Router();
const userAuth = require("../middlewares/auth");
const validator = require("validator");
const bcrypt = require("bcrypt");

const {
  validateEditProfileData,
  validateEditPassword,
} = require("../utils/validation");

router.get("/profile/view", userAuth, (req, res) => {
  try {
    const user = req.user;
    res.send(user);
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

const editProfileHandler = async (req, res) => {
  try {
    const isEditAllowed = validateEditProfileData(req);

    if (!isEditAllowed) {
      throw new Error("Invalid Edit Request!");
    }

    const user = req.user;

    const allowedFields = [
      "firstName",
      "lastName",
      "age",
      "gender",
      "photoURL",
      "about",
      "skills",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();

    res.json({
      message: `${user.firstName}, your profile updated successfully`,
      data: user,
    });
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
};

// Support both PATCH and POST so strict proxies/extensions cannot block profile saves
router.patch("/profile/edit", userAuth, editProfileHandler);
router.post("/profile/edit", userAuth, editProfileHandler);

router.patch("/profile/password", userAuth, async (req, res) => {
  try {
    const isAllowedEditPassword = validateEditPassword(req);

    if (!isAllowedEditPassword) {
      throw new Error("Invalid Edit Request!");
    }

    const user = req.user;

    const newPassword = req.body.password;

    if (!validator.isStrongPassword(newPassword)) {
      throw new Error("Enter a strong password");
    }

    const isSamePassword = await user.validatePassword(newPassword);

    if (isSamePassword) {
      throw new Error("New password cannot be same as the current password!");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.password = passwordHash;

    await user.save();

    res.send("Password updated successfully!");
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

module.exports = router;
