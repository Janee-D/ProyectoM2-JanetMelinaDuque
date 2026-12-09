process.loadEnvFile();

const pool = require("./config");

async function probar() {
  try {
    const result = await pool.query("SELECT NOW() AS ahora");
    console.log("Conexión OK:", result.rows[0].ahora);
  } catch (error) {
    console.error("Error de conexión:", error.message);
  } finally {
    await pool.end();
  }
}

probar();