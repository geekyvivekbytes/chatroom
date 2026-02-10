export class Chatroom {
  #users;
  #currentId;
  constructor() {
    this.#users = [];
    this.#currentId = 0;
  }

  getId() {
    this.#currentId += 1;
    return this.#currentId;
  }

  getUserName({ userId }) {
    const { name } = this.#users.find((user) => user.userId === userId);
    return name;
  }

  getUserCount() {
    return this.#users.length;
  }

  removeUser({ userId }) {
    const indexToRemove = this.#users.findIndex((user) =>
      user.userId === userId
    );
    this.#users.splice(indexToRemove, 1);
  }

  addUser({ userInfo }) {
    this.#users.push(userInfo);
  }

  otherMembers({ userId }) {
    const members = this.#users.filter((user) => user.userId !== userId);
    return members.map(({ name }) => name);
  }

  getUsers() {
    return [...this.#users];
  }
}
