module.exports = function () {
  throw new Error('https module is not available in React Native.');
};
module.exports.request = module.exports;
module.exports.get = module.exports;
