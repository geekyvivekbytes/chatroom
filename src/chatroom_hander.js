import { Chatroom } from "./chatroom.js";

export const connectionHandler = async (listener) => {
  const chatroom = new Chatroom();
  for await (const connection of listener) {
    chatroom.handleUsers(connection);
  }
};
