const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

let registros = [
  {
    id: 1,
    humor: "feliz",
    intensidade: 8,
    descricao: "Dia produtivo no trabalho",
    data: new Date().toISOString().split("T")[0],
  },
  {
    id: 2,
    humor: "neutro",
    intensidade: 5,
    descricao: "Dia comum",
    data: new Date(Date.now() - 86400000).toISOString().split("T")[0],
  },
];
let proximoID = 3;
//Rotas da API
// Obeter todos os registros
app.get("/api/registros", (req, res) => {
  res.json(registros);
});

// Adicionar um novo registro
app.post("/api/registros", (req, res) => {
  const { humor, intensidade, descricao, data } = req.body;
  if (!humor || !intensidade) {
    return res
      .status(400)
      .json({ erro: "Humor e intensidade são obrigatórios." });
  }

  const novoRegistro = {
    id: proximoID++,
    humor: humor,
    intensidade: parseInt(intensidade),
    descricao: descricao || "",
    data: data || new Date().toISOString().split("T")[0],
  };

  registros.push(novoRegistro);
  res.status(201).json(novoRegistro);
});

// atualizar registro
app.put("/api/registros/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { humor, intensidade, descricao } = req.body;

  const registro = registros.find((r) => r.id === id);
  if (!registro) {
    return res.status(404).json({ erro: "Registro não encontrado." });
  }

  registro.humor = humor || registro.humor;
  registro.intensidade = intensidade
    ? parseInt(intensidade)
    : registro.intensidade;
  registro.descricao = descricao !== undefined ? descricao : registro.descricao;

  res.json(registro);
});

// Deletar registro
app.delete("/api/registros/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = registros.findIndex((r) => r.id === id);

  if (index === -1) {
    return res.status(404).json({ erro: "Registro não encontrado." });
  }

  registros.splice(index, 1);
  res.status(204).end();
});

//servir frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

//iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
