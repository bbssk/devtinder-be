//try reproducing :  Cannot set headers after they are sent to the client

console.log("new proj in app.js");

// load variables from the .env file into process.env (AWS keys for SES)
// must run before any file that reads process.env, such as sesClient.js
require("dotenv").config()
//require("./utils/cronjob")

const express = require("express")
const cors = require("cors")
const http = require("http");

const app = new express()

const { connectDB } = require("./middlewares/config/database")




const cookieParser = require('cookie-parser')
const jwt = require('jsonwebtoken')

// CORS (Cross-Origin Resource Sharing) middleware.
// The frontend (Vite, port 5173) and this API (port 3000) are different origins,
// so browsers block the frontend's requests unless the server explicitly allows them.
app.use(cors({
    // Only this origin may call the API. Must be an exact origin (not "*")
    // when credentials are enabled. Change/add origins here for deployment.
    origin: "http://localhost:5173",
    // Sends "Access-Control-Allow-Credentials: true" so the browser accepts and
    // sends cookies (e.g. the JWT auth cookie). The frontend must also set
    // `withCredentials: true` in its axios requests for cookies to be included.
    credentials: true
}))
//middlw ware to convert data degfault it cant collect body
//verify keeps the raw body in req.rawBody, razorpay webhook signature is calculated on the raw body
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf.toString()
    }
}))
//middlw ware to parse cookies
app.use(cookieParser())

const authRouter = require("./routes/auth")
const profileRouter = require("./routes/profile")
const requestRouter = require("./routes/request")
const userRouter = require("./routes/user")
const paymentRouter = require("./routes/payment");
const chatRouter = require("./routes/chat");
const initializeSocket = require("./utils/socket");


//mount the routers so their routes start working (order matters, they are checked top to bottom)
//   generally / runs for all the routes
app.use("/", authRouter)
app.use("/", profileRouter)
app.use("/", requestRouter)
app.use("/", userRouter)
app.use("/", paymentRouter)
app.use("/", chatRouter)


//create socket
const server = http.createServer(app);
initializeSocket(server)

connectDB().then(() => {
    console.log("connection established")
    //listen on the port from .env (PORT), fall back to 3000
    const PORT = process.env.PORT || 3000
    server.listen(PORT, () =>   // IMPORTANT: instead of app placed server for websocket
        console.log("success on port " + PORT),
        console.log("http://localhost:" + PORT + "/")
    )
}).catch((err) => {
    console.error("connection failed", err.message)
})





