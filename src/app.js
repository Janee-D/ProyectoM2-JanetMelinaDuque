const express = require("express");
const authorsRouter = require("./routes/authors.routes");

const app = express();

app.use(express.json());
app.use("/authors", authorsRouter);

module.exports = app;