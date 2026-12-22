
// GET  /chat/:targetUserId   -> saved messages between the logged in user and targetUserId

const express = require("express");
const { userAuth } = require("../middlewares/auth");
const { Chat } = require("../models/chat");

const chatRouter = express.Router();

chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
    try {
        const { targetUserId } = req.params;
        // logged in user comes from the login cookie (userAuth), not from the client
        const userId = req.user._id;

        // chat that has both users inside participants
        const chat = await Chat.findOne({
            participants: { $all: [userId, targetUserId] }
        }).populate({
            path: "messages.senderId",
            select: "firstName lastName"
        })

        // they never chatted: return an empty chat instead of an error
        if (!chat) {
            return res.json({ messages: [] })
        }
        res.json(chat)
    } catch (error) {
        res.status(400).send("ERROR:" + error.message)
    }
})

module.exports = chatRouter;
