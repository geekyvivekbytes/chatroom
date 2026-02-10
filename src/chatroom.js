export class Chatroom {
  constructor() {
    this.users = [];
    this.currentId = 0;
    this.buffer = new Uint8Array(1024);
    this.decoder = new TextDecoder();
    this.encoder = new TextEncoder();
  }

  #getId() {
    this.currentId += 1;
    return this.currentId;
  }

  async #writeMessage(connection, message) {
    await connection.write(this.encoder.encode(message));
  }

  async #readMessage(connection) {
    const bytesRead = await connection.read(this.buffer);
    if (bytesRead === null) {
      return null;
    }
    return this.decoder.decode(this.buffer.slice(0, bytesRead));
  }

  async #removeUser(userId) {
    const indexToRemove = this.users.findIndex((user) =>
      user.userId === userId
    );
    this.users.splice(indexToRemove, 1);
    if (this.users.length === 1) {
      await this.#broadcastWhenOnlyOneMember();
    }
  }

  async #broadcast(userId, message) {
    for (const user of this.users) {
      if (user.userId !== userId) {
        await this.#writeMessage(user.connection, message);
      }
    }
  }

  #createBroadcastMessage(userId, message) {
    const { name } = this.users.find((user) => user.userId === userId);

    return `${name} : ${message}`;
  }

  async #broadcastUserJoin(userId, name) {
    const message = `>> ${name} join the chat\n`;
    await this.#broadcast(userId, message);
  }

  async #broadcastWhenOnlyOneMember() {
    const message = "Wait for one member to start converstaion...\n";
    await this.#broadcast(-1, message);
  }

  async #addUser(connection) {
    const message = "Enter you name : ";
    await this.#writeMessage(connection, message);

    const userId = this.#getId();
    const name = (await this.#readMessage(connection)).trim();

    this.users.push({ name, userId, connection });

    await this.#broadcastUserJoin(userId, name);
    return { userId, connection };
  }

  async #handleUser({ connection, userId }) {
    while (true) {
      const message = await this.#readMessage(connection);

      if (message === null) {
        await connection.close();
        await this.#removeUser(userId);
        return;
      }

      const broadcastMessage = this.#createBroadcastMessage(userId, message);
      this.#broadcast(userId, broadcastMessage);
    }
  }

  async handleUsers(connection) {
    const user = await this.#addUser(connection);
    if (this.users.length === 1) {
      this.#broadcastWhenOnlyOneMember();
    }
    this.#handleUser(user);
  }
}
