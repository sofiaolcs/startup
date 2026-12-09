const { WebSocketServer, WebSocket } = require('ws');
const { sessionsCollection } = require('./database');

const connections = new Set();

function peerProxy(httpServer) {
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws',
    maxPayload: 4096,
  });

  wss.on('connection', async (socket, request) => {
    socket.on('error', console.error);

    socket.on('close', () => {
      connections.delete(socket);
      console.log('WebSocket client disconnected');
    });

    try {
      const origin = request.headers.origin;

      const allowedOrigins = [
        'http://localhost:5173',
        'http://localhost:4000',
        'https://startup.passarela.click',
      ];

      if (!allowedOrigins.includes(origin)) {
        socket.close(1008, 'Invalid origin');
        return;
      }

      const cookies = request.headers.cookie || '';

      const token = cookies
        .split(';')
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith('token='))
        ?.slice(6);

      if (!token) {
        socket.close(1008, 'Unauthorized');
        return;
      }

      const session = await sessionsCollection.findOne({ token });

      if (!session) {
        socket.close(1008, 'Invalid session');
        return;
      }

      if (socket.readyState !== WebSocket.OPEN) {
        return;
      }

      socket.email = session.email;
      socket.token = token;

      connections.add(socket);

      console.log('Authenticated WebSocket:', socket.email);

      socket.send(JSON.stringify({
        type: 'connected',
      }));

      socket.on('message', (data) => {
        if (data.toString() === 'ping') {
          socket.send(JSON.stringify({
            type: 'pong',
          }));
        }
      });
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      socket.close(1011, 'Authentication failed');
    }
  });
}

async function notifyMessage(message) {
  for (const socket of connections) {
    if (
      socket.readyState === WebSocket.OPEN &&
      socket.email === message.recipientEmail
    ) {
      try {
        const session = await sessionsCollection.findOne({
          token: socket.token,
          email: socket.email,
        });

        if (!session) {
          socket.close(1008, 'Invalid session');
          continue;
        }

        if (socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({
            type: 'newMessage',
            message: message,
          }));
        }
      } catch (error) {
        console.error('Message notification failed:', error);
      }
    }
  }
}

function disconnectUser(token) {
  for (const socket of connections) {
    if (socket.token === token) {
      connections.delete(socket);
      socket.close(1008, 'Logged out');
    }
  }
}

module.exports = {
  peerProxy,
  notifyMessage,
  disconnectUser,
};