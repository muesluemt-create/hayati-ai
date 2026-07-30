import { createApp } from "./app";
import { env } from "./utils/env";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Backend running on port ${env.PORT}`);
});