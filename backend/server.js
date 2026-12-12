const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
});

const app = require("./src/app");
const { env } = require("./src/config/env");

app.listen(env.port, () => {
  console.log(`Backend HeseaMart jalan di http://localhost:${env.port}`);
});