require("dotenv").config();
const express = require("express");
const app = express();
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const cookies = require("cookie-parser");
const { limiter } = require("./middlewares/limiter");
const xssSanitize = require("./middlewares/xss");
const { default: mongoose } = require("mongoose");
const path = require("path");
const chatHandler = require("./socket/chat");

app.use(limiter);
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(require("morgan")("dev"));
app.use(cookies());
app.use(xssSanitize);

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.get("/api/health", (req, res) => res.status(200).json("API is Healthy"));
app.use("/api/v1/auth", require("./routes/auth.route"));
app.use("/api/v1/upload", require("./routes/upload.route"));
app.use("/api/v1/items", require("./routes/item.route"));

app.use(errorHandler);
app.use(notFound);

const http = require("http");
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server);

chatHandler(io);

const PORT = process.env.PORT;
const MONGODB_URL = process.env.MONGODB_URL;
mongoose.connect(MONGODB_URL)
        .then(() => {
            server.listen(PORT, () => {
                console.log(`Server Is Running on http://localhost:${PORT}`);
            })
        })
        .catch(err => {
            console.log("Mongodb Error:", err.message)
        })
