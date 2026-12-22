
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
            const roomId = [userId, targetUserId].join("-");
            console.log(roomId)
            socket.join(roomId)
        });
        socket.on("sendMessage", () => {

        });
        socket.on("disconnect", () => {

        });
    });
}

module.exports = initializeSocket