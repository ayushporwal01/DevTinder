const mongoose = require("mongoose");
const { Schema } = mongoose;

const validator = require("validator");
const jwt = require("jsonwebtoken");

const bcrypt = require("bcrypt");

const normalizeGender = (value) => {
  if (typeof value !== "string" || !value.trim()) return value;
  const normalized = value.trim().toLowerCase();
  if (normalized === "male") return "Male";
  if (normalized === "female") return "Female";
  if (normalized === "others" || normalized === "other") return "Others";
  return value.trim();
};

const userSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: "1",
      maxLength: "50",
      trim: true,
      index: true,
    },
    lastName: {
      type: String,
      trim: true,
      minLength: "1",
      maxLength: "50",
    },
    emailId: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
      validate(value) {
        if (
          !validator.isEmail(value, {
            host_whitelist: ["gmail.com"],
          })
        ) {
          throw new Error("Invalid email address " + value);
        }
      },
    },
    password: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      min: 18,
    },
    gender: {
      type: String,
      trim: true,
      // Normalize legacy lowercase values (e.g. "male") before enum validation
      set: normalizeGender,
      enum: {
        values: ["Male", "Female", "Others"],
        message: "{VALUE} is not a valid gender",
      },
    },
    about: {
      type: String,
      minLength: 0,
      maxLength: 200,
      default: "This is the default about of user",
    },
    photoURL: {
      type: String,
      default:
        "https://i.pinimg.com/1200x/65/f4/d9/65f4d91a400d893d02d1151c4616bba5.jpg",

      validate(value) {
        if (!validator.isURL(value)) {
          throw new Error("Invalid photo URL");
        }
      },
    },
    skills: {
      type: [String],
    },
  },
  {
    timestamps: true,
  },
);

userSchema.methods.getJWT = function () {
  const user = this;

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  return token;
};

userSchema.methods.validatePassword = async function (passwordEnteredByUser) {
  const user = this;
  const passwordHash = user.password;

  const isPasswordValid = await bcrypt.compare(
    passwordEnteredByUser,
    passwordHash,
  );

  return isPasswordValid;
};

userSchema.pre("validate", function () {
  if (this.gender) {
    this.gender = normalizeGender(this.gender);
  }
});

// Strip the hashed password whenever a user document is serialized to JSON
userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);
