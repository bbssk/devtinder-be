
const socket = require("socket.io");
const crypto = require("crypto");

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
        socket.on("sendMessage", ({firstName, userId, targetUserId, text}) => {
            //this message should be sent to receiver immediatley
            const roomId = getSecretRoomId(userId, targetUserId);
            io.to(roomId).emit("messageReceived", {firstName, userId, text})
        });
        socket.on("disconnect", () => {

        });
    });
}

module.exports = initializeSocket