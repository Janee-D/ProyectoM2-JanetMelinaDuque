const fs = require("fs");

if (fs.existsSync(".env")) {
  process.loadEnvFile();
}

const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});