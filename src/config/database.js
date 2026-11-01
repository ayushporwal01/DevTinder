const mongoose = require("mongoose");

const connectDB = async () => {
  await mongoose.connect(
    "mongodb+srv://porwalayush953_db_user:JyC8Bebg7sIL7i6k@namastenodejs.nnvpyuv.mongodb.net/devTinder",
  );
};

module.exports = connectDB;
