import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] }
  });

  io.on("connection", (socket) => {
    console.log("Yeni client bağlandı:", socket.id);

    socket.on("joinUser", (userId) => {
      socket.join(userId); // kullanıcı odasına katılıyor
    });

    socket.on("orderStatusChange", ({ userId, orderId, status }) => {
      io.to(userId).emit("orderStatusUpdated", { orderId, status });
    });
  });

  return io;
};

export const getIo = () => {
  if (!io) throw new Error("Socket.IO not initialized!");
  return io;
};
