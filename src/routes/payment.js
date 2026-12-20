

const express = require("express");
const { userAuth } = require("../middlewares/auth");
const razorpayIntance = require("../utils/razorpay")

const paymentRouter = express.Router();

paymentRouter.post("/payment/create", userAuth, async (req, res) => {
    try {

        const order = await razorpayIntance.orders.create({
            amount: 5000, //if currency is in INR, amount is paise
            currency: "INR",
            receipt: "reciept#1",
            notes: {
                firstname: "",
                lastname: "",
                membershipType: "silver"
            }
        })
        //save in db
            
        //return order
        res.json({order})

    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }
})

module.exports = paymentRouter;