import { Chatroom } from "./chatroom.js";

const BUFFER = new Uint8Array(1024);
const DECODER = new TextDecoder();
const ENCODER = new TextEncoder();

const writeMessage = async (connection, message) => {
  await connection.write(ENCODER.encode(message));
};

const readMessage = async (connection) => {
  const bytesRead = await connection.read(BUFFER);
  if (bytesRead === null) {
    return null;
  }
  return DECODER.decode(BUFFER.slice(0, bytesRead));
};

const broadcast = async (userId, message, users) => {
  for (const user of users) {
    if (user.userId !== userId) {
      await writeMessage(user.connection, message);
    }
  }
};

const broadcastUserLeft = async (userId, chatroom) => {
  const message = `>> ${name} left the chat\n`;
  await broadcast(userId, message, chatroom.getUsers());
};

const handleUser = async (connection, userId, chatroom) => {
  const name = chatroom.getUserName({ userId });

  const joinMessage = `>> ${name} join the chatroom\n`;
  broadcast(userId, joinMessage, chatroom.getUsers());

  while (true) {
    const userMessage = await readMessage(connection, chatroom);

    if (userMessage === null || userMessage.trim() === "[exit]") {
      await connection.close();
      await broadcastUserLeft(userId, chatroom);
      chatroom.removeUser({ userId });
      return;
    }

    const message = `${name} : ${userMessage}`;
    broadcast(userId, message, chatroom.getUsers());
  }
};

const takeUserInfo = async (connection, chatroom) => {
  const message = "Enter you name : ";
  await writeMessage(connection, message);

  const userId = chatroom.getId();
  const name = (await readMessage(connection)).trim();

  console.log({ name, userId }, "join the chatroom");
  return { userId, name, connection };
};

const handleUsers = async (connection, chatroom) => {
  const userInfo = await takeUserInfo(connection, chatroom);
  chatroom.addUser({ userInfo });

  handleUser(userInfo.connection, userInfo.userId, chatroom);
};

export const connectionHandler = async (listener) => {
  const chatroom = new Chatroom();
  console.log("Chatroom open user can join in it");
  for await (const connection of listener) {
    handleUsers(connection, chatroom);
  }
};
