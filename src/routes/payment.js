

const express = require("express");
const { userAuth } = require("../middlewares/auth");
const razorpayIntance = require("../utils/razorpay")
const Payment = require("../models/payment");
const { membershipAmount } = require("../utils/constants");

const paymentRouter = express.Router();

paymentRouter.post("/payment/create", userAuth, async (req, res) => {
    try {
        const { membershipType } = req.body;
        const { firstName, lastName } = req.user;
        const order = await razorpayIntance.orders.create({
            amount: membershipAmount[membershipType] * 100, //if currency is in INR, amount is paise
            currency: "INR",
            receipt: "reciept#1",
            notes: {
                firstname: firstName,
                lastname: lastName,
                membershipType: membershipType
            }
        })
        //save in db
        const payment = new Payment({
            userId: req.user._id,
            orderId: order.id,
            status: order.status,
            amount: order.amount,
            currency: order.currency,
            receipt: order.receipt,
            notes: order.notes
        })
        const savedPayment = await payment.save()
        //return order
        //keyId = public razorpay key, the frontend needs it to open the checkout
        res.json({ ...savedPayment.toJSON(), keyId: process.env.RAZORPAY_KEY_ID })

    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }
})

module.exports = paymentRouter;