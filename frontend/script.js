class RegistroHumor {
  constructor() {
    this.registros = [];
    this.humorSelecionado = null;
    this.init();
  }

  init() {
    this.carregarRegistros();
    this.configurarEventos();
    this.configurarDataAtual();
  }

  configurarEventos() {
    // Formulário
    document.getElementById("form-humor").addEventListener("submit", (e) => {
      e.preventDefault();
      this.salvarRegistro();
    });

    // Botões de humor
    document.querySelectorAll(".btn-humor").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        this.selecionarHumor(e.target);
      });
    });

    // Slider de intensidade
    document.getElementById("intensidade").addEventListener("input", (e) => {
      document.getElementById("valor-intensidade").textContent = e.target.value;
    });
  }

  configurarDataAtual() {
    const hoje = new Date().toISOString().split("T")[0];
    document.getElementById("data").value = hoje;
  }

  selecionarHumor(btn) {
    // Remover seleção anterior
    document.querySelectorAll(".btn-humor").forEach((b) => {
      b.classList.remove("selecionado");
    });

    // Adicionar seleção atual
    btn.classList.add("selecionado");
    this.humorSelecionado = btn.dataset.humor;
    document.getElementById("humor").value = this.humorSelecionado;
  }

  async carregarRegistros() {
    try {
      const response = await fetch("/api/registros");
      this.registros = await response.json();
      this.renderizarRegistros();
    } catch (error) {
      console.error("Erro ao carregar registros:", error);
      this.mostrarMensagem("Erro ao carregar registros");
    }
  }

  async salvarRegistro() {
    const formData = {
      data: document.getElementById("data").value,
      humor: this.humorSelecionado,
      intensidade: parseInt(document.getElementById("intensidade").value),
      descricao: document.getElementById("descricao").value,
    };

    if (!formData.humor) {
      this.mostrarMensagem("Por favor, selecione um humor");
      return;
    }

    try {
      const response = await fetch("/api/registros", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const novoRegistro = await response.json();
        this.registros.unshift(novoRegistro);
        this.renderizarRegistros();
        this.limparFormulario();
        this.mostrarMensagem("Registro salvo com sucesso!", "sucesso");
      } else {
        throw new Error("Erro ao salvar registro");
      }
    } catch (error) {
      console.error("Erro ao salvar registro:", error);
      this.mostrarMensagem("Erro ao salvar registro");
    }
  }

  async atualizarRegistro(id, dados) {
    try {
      const response = await fetch(`/api/registros/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
      });

      if (response.ok) {
        const registroAtualizado = await response.json();
        const index = this.registros.findIndex((r) => r.id === id);
        if (index !== -1) {
          this.registros[index] = registroAtualizado;
        }
        this.renderizarRegistros();
        this.mostrarMensagem("Registro atualizado com sucesso!", "sucesso");
      } else {
        throw new Error("Erro ao atualizar registro");
      }
    } catch (error) {
      console.error("Erro ao atualizar registro:", error);
      this.mostrarMensagem("Erro ao atualizar registro");
    }
  }

  async excluirRegistro(id) {
    if (!confirm("Tem certeza que deseja excluir este registro?")) {
      return;
    }

    try {
      const response = await fetch(`/api/registros/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        this.registros = this.registros.filter((r) => r.id !== id);
        this.renderizarRegistros();
        this.mostrarMensagem("Registro excluído com sucesso!", "sucesso");
      } else {
        throw new Error("Erro ao excluir registro");
      }
    } catch (error) {
      console.error("Erro ao excluir registro:", error);
      this.mostrarMensagem("Erro ao excluir registro");
    }
  }

  renderizarRegistros() {
    const container = document.getElementById("lista-registros");

    if (this.registros.length === 0) {
      container.innerHTML = "<p>Nenhum registro encontrado.</p>";
      return;
    }

    // Ordenar por data (mais recente primeiro)
    const registrosOrdenados = [...this.registros].sort(
      (a, b) => new Date(b.data) - new Date(a.data)
    );

    container.innerHTML = registrosOrdenados
      .map(
        (registro) => `
            <div class="registro ${registro.humor}">
                <div class="registro-header">
                    <div class="registro-data">${this.formatarData(
                      registro.data
                    )}</div>
                    <div class="registro-humor">${this.getEmojiHumor(
                      registro.humor
                    )}</div>
                </div>
                <div class="registro-intensidade">Intensidade: ${
                  registro.intensidade
                }/10</div>
                ${
                  registro.descricao
                    ? `<div class="registro-descricao">${registro.descricao}</div>`
                    : ""
                }
                <div class="registro-actions">
                    <button class="btn-editar" onclick="app.editarRegistro(${
                      registro.id
                    })">Editar</button>
                    <button class="btn-excluir" onclick="app.excluirRegistro(${
                      registro.id
                    })">Excluir</button>
                </div>
            </div>
        `
      )
      .join("");
  }

  formatarData(data) {
    const date = new Date(data);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  getEmojiHumor(humor) {
    const emojis = {
      "muito-feliz": "😄",
      feliz: "🙂",
      neutro: "😐",
      triste: "🙁",
      "muito-triste": "😞",
    };
    return emojis[humor] || "😐";
  }

  limparFormulario() {
    document.getElementById("form-humor").reset();
    document.querySelectorAll(".btn-humor").forEach((btn) => {
      btn.classList.remove("selecionado");
    });
    this.humorSelecionado = null;
    document.getElementById("humor").value = "";
    document.getElementById("valor-intensidade").textContent = "5";
    this.configurarDataAtual();
  }

  editarRegistro(id) {
    const registro = this.registros.find((r) => r.id === id);
    if (registro) {
      document.getElementById("data").value = registro.data;
      document.getElementById("intensidade").value = registro.intensidade;
      document.getElementById("valor-intensidade").textContent =
        registro.intensidade;
      document.getElementById("descricao").value = registro.descricao || "";

      // Selecionar o humor
      this.humorSelecionado = registro.humor;
      document.getElementById("humor").value = registro.humor;
      document.querySelectorAll(".btn-humor").forEach((btn) => {
        btn.classList.remove("selecionado");
        if (btn.dataset.humor === registro.humor) {
          btn.classList.add("selecionado");
        }
      });

      // Scroll para o formulário
      document
        .querySelector(".formulario")
        .scrollIntoView({ behavior: "smooth" });
    }
  }

  mostrarMensagem(mensagem, tipo = "erro") {
    // Criar elemento de mensagem
    const msgElement = document.createElement("div");
    msgElement.textContent = mensagem;
    msgElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 1000;
            ${
              tipo === "sucesso"
                ? "background: #4CAF50;"
                : "background: #f44336;"
            }
        `;

    document.body.appendChild(msgElement);

    // Remover após 3 segundos
    setTimeout(() => {
      if (msgElement.parentNode) {
        msgElement.parentNode.removeChild(msgElement);
      }
    }, 3000);
  }
}

// Inicializar a aplicação
const app = new RegistroHumor();
