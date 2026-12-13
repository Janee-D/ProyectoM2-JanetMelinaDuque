const express = require("express");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const authorsRouter = require("./routes/authors.routes");
const postsRouter = require("./routes/posts.routes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

const swaggerDocument = YAML.load(path.join(__dirname, "..", "openapi.yaml"));

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/authors", authorsRouter);
app.use("/posts", postsRouter);
app.get("/", (req, res) => {
  res.redirect("/api-docs");
});

app.use(errorHandler);

module.exports = app;