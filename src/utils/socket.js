
const socket = require("socket.io");
const crypto = require("crypto");
const { Chat } = require("../models/chat");

// same 2 users always give the same room id (sort), and the id is a hash,
// so the real user ids are not visible in the room name
const getSecretRoomId = (userId, targetUserId) => {
    return crypto
        .createHash("sha256")
        .update([userId, targetUserId].sort().join("$"))
        .digest("hex");
}

const initializeSocket = (server) => {
    const io = socket(server, {
        cors: {
            origin: "http://localhost:5173"
        }
    })
    io.on("connection", (socket) => {
        //handle events
        socket.on("joinChat", ({ userId, targetUserId }) => {
            const roomId = getSecretRoomId(userId, targetUserId);
            console.log(roomId)
            socket.join(roomId)
        });
        socket.on("sendMessage", async ({firstName, lastName, userId, targetUserId, text}) => {
            //this message should be sent to receiver immediatley
            const roomId = getSecretRoomId(userId, targetUserId);
            try {
                // find the chat of these 2 users, create it if they never chatted before
                let chat = await Chat.findOne({
                    participants: { $all: [userId, targetUserId] }
                })
                if (!chat) {
                    chat = new Chat({
                        participants: [userId, targetUserId],
                        messages: []
                    })
                }

                // save the message in the db
                chat.messages.push({ senderId: userId, text })
                await chat.save()

                io.to(roomId).emit("messageReceived", {firstName, lastName, userId, text})
            } catch (error) {
                console.log("sendMessage failed: " + error.message)
            }
        });
        socket.on("disconnect", () => {

        });
    });
}

module.exports = initializeSocket