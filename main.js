import { connectionHandler } from "./src/chatroom_hander.js";

const main = () => {
  const listener = Deno.listen(
    {
      hostname: "0.0.0.0",
      port: 8000,
      transport: "tcp",
    },
  );
  connectionHandler(listener);
};

main();
