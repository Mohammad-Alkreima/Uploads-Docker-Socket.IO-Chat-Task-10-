const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "name is required"]
    },
    email: {
        type: String,
        required: [true, "email is required"],
        unique: [true, "email is already exsist"]
    },
    password: {
        type: String,
        required: [true, "password is required"]
    },
    file: String
}, {
    timestamps: true
});

module.exports = mongoose.model("User", userSchema);