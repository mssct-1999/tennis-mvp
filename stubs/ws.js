const ws = global.WebSocket || function () {
  throw new Error('WebSocket is not available in this environment.');
};

module.exports = ws;
module.exports.WebSocket = ws;
