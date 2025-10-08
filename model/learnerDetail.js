const mongoose = require("mongoose");

const learnerDetailSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Username is required"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"]
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters"]
    },
    mobile: {
        type:String,
        required: [true, "Mobile number is required"],
        match: /^[0-9]{10}$/
    },
    role: {
        type: String,
        enum: ["co-ordinator", "educator", "learner"],
        required: true,
        lowercase: true,
        trim:true
    }
}, { timestamps: true });

module.exports = mongoose.model("learnerdetail", learnerDetailSchema);
