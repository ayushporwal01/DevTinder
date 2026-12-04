const express = require("express");
const router = express.Router();
const User = require("../models/user");
const bcrypt = require("bcrypt");
const { validateSignUpData } = require("../utils/validation");

//Cookie Config
const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

//Signup
router.post("/signup", async (req, res) => {
  try {
    //Validation signup data
    validateSignUpData(req);

    const {
      firstName,
      lastName,
      emailId,
      password,
      age,
      gender,
      photoURL,
      skills,
    } = req.body;

    const existingUser = await User.findOne({ emailId });
    if (existingUser) {
      return res.status(409).json({
        message: "Account already exists. Please login.",
      });
    }

    //Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    //Creating a new user
    const user = new User({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
      age,
      gender,
      photoURL: photoURL?.trim() || undefined,
      skills,
    });

    const savedUser = await user.save();

    //Generate JWT
    const token = await user.getJWT();

    //Set auth cookie
    res.cookie("token", token, cookieOptions);
    res.json({ message: "User Added Successfully!", data: savedUser });
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

//Login
router.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;

    const user = await User.findOne({ emailId: emailId });
    if (!user) {
      throw new Error("Invalid credentials");
    }

    //Compare password
    const isPassword = await user.validatePassword(password);

    // Reject invalid passwords immediately instead of letting the request hang
    if (!isPassword) {
      throw new Error("Invalid credentials");
    }

    //Generate JWT
    const token = await user.getJWT();

    //Add the token to cookie and sends the response back to the user
    res.cookie("token", token, cookieOptions);

    res.json({
      message: "Login Successful!",
      data: user,
    });
  } catch (err) {
    res.status(401).send("ERROR: " + err.message);
  }
});

//Logout
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });

  res.send("Logout Successfull!");
});

module.exports = router;
