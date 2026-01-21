import app from "./index";
import { connectMongo } from "./config/mongo";
import { env } from "./config/env";

async function start() {
  await connectMongo();
  app.listen(env.PORT, () =>
    console.log(`Server running on port ${env.PORT}`)
  );
}

start();
