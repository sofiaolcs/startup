const { WebSocketServer } = require('ws');

function peerProxy(httpServer) {
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws',
  });

  wss.on('connection', (socket) => {
    console.log('WebSocket client connected');

    socket.on('error', console.error);

    socket.on('message', (data) => {
      console.log('Received:', data.toString());

      socket.send(JSON.stringify({
        type: 'acknowledgment',
        text: 'Message received by server',
      }));
    });

    socket.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });
}

module.exports = { peerProxy };