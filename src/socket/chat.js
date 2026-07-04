const Message = require("../models/Message");
const activeUsers = {};

const chatHandler = (io) => {
    io.on("connection", (socket) => {
        console.log(`User connected: ${socket.id}`);

        socket.on("chat:join", async({ username }) => {
            console.log(`${username} joined the chat`);
            
            // إضافة المستخدم للقائمة عند انضمامه
            socket.username = username;
            activeUsers[socket.id] = username;

            socket.broadcast.emit("chat:join", { username });

            // إرسال القائمة المحدثة بالكامل لجميع المتصلين
            io.emit("chat:users_list", Object.values(activeUsers));
            
            // جلب اخر 50 رسال
            try {
                const oldMessages = await Message.find({username}).sort({createdAt: -1});
                socket.emit("chat:history", oldMessages);
            } catch(err) {
                console.log("Error: ", err.message);
            }
        });
        
        // حفظ الرسالة في قاعدة البيانات
        socket.on("chat:message", async({ username, text }) => {
            try {
                const newMessage = await Message.create({username, text});
                io.emit("chat:message", {
                    username,
                    text,
                    timestamp: newMessage.timestamp
                });
            } catch(err) {
                console.log("Error: ", err.message);
                socket.emit("chat:error", {
                    message: "Failed to send message"
                })
            }
            // io.emit("chat:message", { username, text });
        });

        socket.on("chat:typing", ({ username }) => {
            socket.broadcast.emit("chat:typing", { username });
        });

        socket.on("disconnect", () => {
            console.log(`User disconnected: ${socket.id}`);
            if(socket.username) {
                socket.broadcast.emit("chat:leave", {
                    username: socket.username,
                    message: `${socket.username} has left the chat`
                })
            }

            // 3- إزالة المستخدم من القائمة عند قطع الاتصال
            delete activeUsers[socket.id];
            // 4- بث القائمة الجديدة بعد الحذف ليعلم الجميع من تبقى
            io.emit("chat:users_list", Object.values(activeUsers));
        });
    });
};

module.exports = chatHandler;
