module.exports = function () {
  throw new Error('net module is not available in React Native.');
};
module.exports.Socket = function () {
  throw new Error('net.Socket is not available in React Native.');
};
