
const mongoose = require('mongoose');

// one message inside a chat
const messageSchema = new mongoose.Schema({
    // who sent it
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    text: {
        type: String,
        required: true,
    },
}, { timestamps: true }); // createdAt = time the message was sent

// one chat document per pair of users, all their messages are inside it
const chatSchema = new mongoose.Schema({
    // the 2 users of the chat
    participants: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    ],
    messages: [messageSchema],
}, { timestamps: true });

const Chat = mongoose.model("Chat", chatSchema)

module.exports = { Chat }
