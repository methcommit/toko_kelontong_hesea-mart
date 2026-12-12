const express = require("express");
const cors = require("cors");
const path = require("path");
const apiRouter = require("./routes/api");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandlers");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", apiRouter);
app.use(express.static(path.join(__dirname, "..", "..", "dist")));

app.use((req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  res.sendFile(path.join(__dirname, "..", "..", "dist", "index.html"), (error) => {
    if (error) next();
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
