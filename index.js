const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require("socket.io");
require('dotenv').config({path : path.join(__dirname, ".env")});

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
    cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, './index.html'));
});


const users = {}

io.on('connection', (socket) => {

  socket.on('register', (username) => {
    users[username] = socket.id;
  });


  socket.on('private message', ({ to, msg, from }) => {
    const receiverId = users[to];
    if (receiverId) {
      io.to(receiverId).emit('private message', { from, msg });
    }
  });

  
  socket.on('disconnect', () => {
    for (const name in users) {
      if (users[name] === socket.id) {
        delete users[name];
       
        break;
      }
    }
  });
});

httpServer.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}.........`);
});
