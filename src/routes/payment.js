

const express = require("express");
const { userAuth } = require("../middlewares/auth");
const razorpayIntance = require("../utils/razorpay")
const Payment = require("../models/payment");
const { User } = require("../models/user");
const { validateWebhookSignature } = require("razorpay/dist/utils/razorpay-utils");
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

// Razorpay calls this URL itself (no login cookie), so NO userAuth here.
// Security comes from verifying the signature with the webhook secret.
// never call userAuth here
// https:bbssk.in/api/payment/webhook is webhook created on razorpay
paymentRouter.post("/payment/webhook", async (req, res) => {
    try {
        // signature razorpay sends in this header
        const webhookSignature = req.get("x-razorpay-signature")

        // must be the RAW body, exactly as razorpay sent it (see express.json verify in app.js)
        const isWebhookValid = validateWebhookSignature(
            JSON.stringify(req.body),
            webhookSignature,
            //secret was created by me inside webhooks
            process.env.RAZORPAY_WEBHOOK_SECRET
        )

        if (!isWebhookValid) {
            return res.status(400).json({ msg: "Webhook signature is invalid" })
        }

        // signature is valid, so the data really came from razorpay
        const { event, payload } = req.body

        if (event === "payment.captured" || event === "payment.failed") {
            const paymentDetails = payload.payment.entity
            const payment = await Payment.findOne({ orderId: paymentDetails.order_id })
            if (payment) {
                payment.paymentId = paymentDetails.id
                payment.status = paymentDetails.status
                await payment.save()

                // payment succeeded: make the user premium
                if (event === "payment.captured") {
                    const user = await User.findOne({ _id: payment.userId })
                    if (user) {
                        user.isPremium = true
                        user.membershipType = payment.notes.membershipType
                        await user.save()
                    }
                }
            }
        }

        // always answer 200 for a verified webhook, otherwise razorpay keeps retrying
        return res.status(200).json({ msg: "Webhook received successfully" })
    } catch (error) {
        return res.status(500).json({ msg: error.message })
    }
})

paymentRouter.post("/premium/verify", userAuth, async (req, res) => {
    const user = req.user;
    if (user.isPremium) {
        return res.json({ isPremium: true })
    }
    return res.json({ isPremium: false })
})

module.exports = paymentRouter;