const express = require("express");
const authorsRouter = require("./routes/authors.routes");
const postsRouter = require("./routes/posts.routes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(express.json());
app.use("/authors", authorsRouter);
app.use("/posts", postsRouter);

app.use(errorHandler);

module.exports = app;