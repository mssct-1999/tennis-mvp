class RealtimeClient {
  constructor() {
    this.channels = [];
  }

  channel() {
    const channel = {
      subscribe: () => channel,
      unsubscribe: async () => 'ok',
    };
    this.channels.push(channel);
    return channel;
  }

  getChannels() {
    return this.channels;
  }

  removeChannel() {
    return Promise.resolve('ok');
  }

  removeAllChannels() {
    this.channels = [];
    return Promise.resolve('ok');
  }

  disconnect() {
    return undefined;
  }

  setAuth() {
    return undefined;
  }
}

module.exports = { RealtimeClient };
module.exports.default = { RealtimeClient };
