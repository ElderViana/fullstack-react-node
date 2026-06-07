import mysql from "mysql2/promise";
import "dotenv/config";

export const bd = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export async function user() {
  try {
    const sqlCriarTabela = `
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await bd.query(sqlCriarTabela);
    console.log('Tabela "usuarios" verificada/criada com sucesso! 🛠️');
  } catch (erro) {
    console.error("Erro ao criar tabela:", erro.message);
  }
}
