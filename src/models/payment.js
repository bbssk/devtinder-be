
const mongoose = require('mongoose');


const paymentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    paymentId: {
        type: String,
    },
    // razorpay order id, from razorpayInstance.orders.create(...) -> order.id
    orderId: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        required: true,
    },

    // in INR the amount is in paise (5000 = Rs 50)
    amount: {
        type: Number,
        required: true,
    },
    currency: {
        type: String,
        required: true,
    },
    receipt: {
        type: String,
        required: true,
    },
    // same shape as the notes sent to razorpay
    notes: {
        firstName: {
            type: String,
        },
        lastName: {
            type: String,
        },
        membershipType: {
            type: String, // "silver" or "gold"
        },
    },
}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema)