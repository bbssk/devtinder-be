
const socket = require("socket.io");
const initializeSocket = (server) => {
    const io = socket(server, {
        cors: {
            origin: "http://localhost:5173"
        }
    })
    io.on("connection", (socket) => {
        //handle events
        socket.on("joinChat", ({ userId, targetUserId }) => {
            const roomId = [userId, targetUserId].sort().join("-");
            console.log(roomId)
            socket.join(roomId)
        });
        socket.on("sendMessage", ({firstName, userId, targetUserId, newMessage}) => {
            //this message should be sent to receiver immediatley
            const roomId= [userId, targetUserId].sort().join("-")
            io.to(roomId).emit("messageReceived", {firstName, newMessage})
        });
        socket.on("disconnect", () => {

        });
    });
}

module.exports = initializeSocket