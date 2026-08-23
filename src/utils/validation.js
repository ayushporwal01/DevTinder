const validator = require("validator");

const validateSignUpData = (req) => {
  const { firstName, lastName, emailId, password } = req.body;

  if (!firstName || !lastName) {
    throw new Error("Name is not valid!");
  } else if (!emailId || !validator.isEmail(emailId)) {
    throw new Error("Email is not valid!");
  } else if (!password || !validator.isStrongPassword(password)) {
    throw new Error("Enter a strong password");
  }
};

const validateEditProfileData = (req) => {
  const allowedEditFields = [
    "firstName",
    "lastName",
    "age",
    "gender",
    "about",
    "photoURL",
    "skills",
  ];

  const isEditAllowed = Object.keys(req.body).every((field) =>
    allowedEditFields.includes(field),
  );

  return isEditAllowed;
};

const validateEditPassword = (req) => {
  const allowedFields = ["password"];

  const fields = Object.keys(req.body);

  return (
    fields.length > 0 && fields.every((field) => allowedFields.includes(field))
  );
};

module.exports = {
  validateSignUpData,
  validateEditProfileData,
  validateEditPassword,
};
