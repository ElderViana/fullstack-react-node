import express from "express";
import cors from "cors";

import mysql from "mysql2/promise";
import "dotenv/config";

const bd = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const app = express();
app.use(express.json());
app.use(cors());

app.post("/users", async (req, res) => {
  try {
    console.log("Conectando ao banco de dados do XAMPP...");

    const newName = req.body.name;
    const newEmail = req.body.email;
    const newAddress = req.body.address;
    const newAge = req.body.age;

    console.log(`Inserindo o usuário ${newName}...`);

    const sqlInsert =
      "INSERT INTO user (name, email, address, age) VALUES (?, ?, ?, ?)";
    const [result] = await bd.query(sqlInsert, [
      newName,
      newEmail,
      newAddress,
      newAge,
    ]);

    console.log("Data successfully entered!");

    console.log("Searching for database details...");

    const sqlSearch = "SELECT * FROM user";
    const [lines] = await bd.query(sqlSearch);

    console.log("Data found in the database:");
    console.table(lines);

    const createdUser = {
      id: result.insertId,
      name: newName,
      email: newEmail,
      address: newAddress,
      age: newAge,
    };

    return res.status(201).json(createdUser);
  } catch (error) {
    console.error("Oops, an error occurred:", error.message);
    return res.status(500).json({ error: "Erro interno no servidor" });
  }
});

app.get("/users", async (req, res) => {
  const [lines] = await bd.query("SELECT * FROM user");
  console.log("Data found in the databse:");
  console.table(lines);

  res.status(200).json(lines);
  console.log(res.body);
});

app.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, age } = req.body;

    console.log(`Atualizando o usuário com ID ${id}...`);

    const sqlUpdate =
      "UPDATE user SET name = ?, email = ?, address = ?, age = ? WHERE id = ?";
    await bd.query(sqlUpdate, [name, email, address, age, id]);

    console.log("Data successfully updated!");

    const [lines] = await bd.query("SELECT * FROM user");
    console.table(lines);

    res.status(200).json({ message: "Usuário atualizado com sucesso!" });
  } catch (error) {
    console.error("Oops, an error occurred:", error.message);
    res.status(500).json({ error: "Erro ao atualizar usuário." });
  }
});

app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`Excluindo o usuário com ID ${id}...`);

    const sqlDelete = "DELETE FROM user WHERE id = ?";
    await bd.query(sqlDelete, [id]);

    console.log("Data successfully deleted!");

    const [lines] = await bd.query("SELECT * FROM user");
    console.table(lines);

    res.status(200).json({ message: "Usuário deletado com sucesso!" });
  } catch (error) {
    console.error("Oops, an error occurred:", error.message);
    res.status(500).json({ error: "Erro ao deletar usuário." });
  }
});

app.get("/users", async (req, res) => {
  try {
    const { name } = req.query;
    if (name) {
      console.log(`Buscando usuário pelo Query Param name: ${name}...`);

      const sqlSearchByName = "SELECT * FROM user WHERE name = ?";
      const [lines] = await bd.query(sqlSearchByName, [name]);
      if (lines.length > 0) {
        console.log(`Usuário '${name}' encontrado!`);
        console.table(lines);
        return res.status(200).json(lines);
      }

      console.log(`Usuário '${name}' não encontrado. Trazendo todos...`);
    }

    const [allUsers] = await bd.query("SELECT * FROM user");

    console.log("Retornando todos os usuários do banco:");
    console.table(allUsers);

    return res.status(200).json(allUsers);
  } catch (error) {
    console.error("Erro na busca por Query Params:", error.message);
    return res.status(500).json({ error: "Erro interno no servidor." });
  }
});

app.listen(3000);
