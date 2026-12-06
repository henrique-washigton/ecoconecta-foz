// Envio e listagem de depoimentos via Supabase (REST, com a chave pública).
// Se o Supabase não estiver configurado, a página continua funcionando e mostra um aviso.
(function () {
  "use strict";

  var CHAVE_ENVIO = "ecoconecta_ultimo_envio";
  var INTERVALO_MS = 60 * 1000;
  var TIPOS_VALIDOS = ["depoimento", "dica", "sugestao"];
  var ROTULOS_TIPO = { depoimento: "Depoimento", dica: "Dica", sugestao: "Sugestão" };

  var form = document.getElementById("form-depoimento");
  if (!form) return;

  var campos = {
    nome: document.getElementById("nome"),
    tipo: document.getElementById("tipo"),
    mensagem: document.getElementById("mensagem"),
    bairro: document.getElementById("bairro"),
    consentimento: document.getElementById("consentimento"),
    site: document.getElementById("site")
  };
  var erros = {
    nome: document.getElementById("erro-nome"),
    mensagem: document.getElementById("erro-mensagem"),
    bairro: document.getElementById("erro-bairro"),
    consentimento: document.getElementById("erro-consentimento")
  };
  var contador = document.getElementById("contador-mensagem");
  var btnEnviar = document.getElementById("btn-enviar");
  var resultado = document.getElementById("resultado-envio");
  var avisoSupabase = document.getElementById("aviso-supabase");
  var lista = document.getElementById("lista-depoimentos");
  var statusLista = document.getElementById("status-lista");
  var chips = document.querySelectorAll(".chip-filtro");
  var filtroAtual = "todos";

  // Configuração
  function supabaseConfigurado() {
    var cfg = window.SUPABASE_CONFIG;
    return !!(cfg && cfg.url && cfg.anonKey &&
      cfg.url.indexOf("SEU-PROJETO") === -1 &&
      cfg.anonKey.indexOf("SUA-CHAVE") === -1);
  }

  function cabecalhos() {
    return {
      "Content-Type": "application/json",
      "apikey": window.SUPABASE_CONFIG.anonKey,
      "Authorization": "Bearer " + window.SUPABASE_CONFIG.anonKey
    };
  }

  function desabilitarFormulario(motivo) {
    avisoSupabase.textContent = motivo;
    avisoSupabase.hidden = false;
    btnEnviar.disabled = true;
  }

  // Validação
  function limpar(el) {
    if (el) el.textContent = "";
  }

  function validar() {
    var ok = true;
    var nome = campos.nome.value.trim();
    var mensagem = campos.mensagem.value.trim();
    var bairro = campos.bairro.value.trim();

    limpar(erros.nome);
    limpar(erros.mensagem);
    limpar(erros.bairro);
    limpar(erros.consentimento);

    if (nome.length < 2 || nome.length > 40) {
      erros.nome.textContent = "Informe um nome ou apelido de 2 a 40 caracteres.";
      ok = false;
    }
    if (mensagem.length < 10 || mensagem.length > 500) {
      erros.mensagem.textContent = "A mensagem deve ter de 10 a 500 caracteres.";
      ok = false;
    }
    if (bairro.length > 40) {
      erros.bairro.textContent = "O bairro deve ter no máximo 40 caracteres.";
      ok = false;
    }
    if (!campos.consentimento.checked) {
      erros.consentimento.textContent = "Marque a caixa de consentimento para enviar.";
      ok = false;
    }
    return ok;
  }

  // Contador de caracteres
  campos.mensagem.addEventListener("input", function () {
    contador.textContent = campos.mensagem.value.length + " / 500 caracteres";
  });

  // Limite de envio (anti-spam simples)
  function tempoRestante() {
    try {
      var ultimo = parseInt(window.localStorage.getItem(CHAVE_ENVIO), 10);
      if (isNaN(ultimo)) return 0;
      return Math.max(0, INTERVALO_MS - (Date.now() - ultimo));
    } catch (e) {
      return 0;
    }
  }

  function registrarEnvio() {
    try {
      window.localStorage.setItem(CHAVE_ENVIO, String(Date.now()));
    } catch (e) {
      // Sem armazenamento: o limite não será lembrado entre recarregamentos.
    }
  }

  // Envio
  form.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    resultado.textContent = "";

    // Honeypot: se preenchido, é robô. Finge sucesso e não envia.
    if (campos.site.value.trim() !== "") {
      form.reset();
      resultado.textContent = "Obrigado! Seu comentário será publicado após revisão.";
      return;
    }

    if (!validar()) {
      resultado.textContent = "Corrija os campos destacados para enviar.";
      return;
    }

    var espera = tempoRestante();
    if (espera > 0) {
      resultado.textContent = "Aguarde " + Math.ceil(espera / 1000) + " segundos antes de enviar outro comentário.";
      return;
    }

    var tipo = campos.tipo.value;
    if (TIPOS_VALIDOS.indexOf(tipo) === -1) {
      resultado.textContent = "Tipo inválido.";
      return;
    }

    var corpo = {
      nome: campos.nome.value.trim(),
      tipo: tipo,
      mensagem: campos.mensagem.value.trim(),
      bairro: campos.bairro.value.trim() || null,
      aprovado: false
    };

    btnEnviar.disabled = true;
    try {
      var resposta = await fetch(window.SUPABASE_CONFIG.url + "/rest/v1/depoimentos", {
        method: "POST",
        headers: Object.assign({ "Prefer": "return=minimal" }, cabecalhos()),
        body: JSON.stringify(corpo)
      });
      if (!resposta.ok) {
        throw new Error("HTTP " + resposta.status);
      }
      registrarEnvio();
      form.reset();
      contador.textContent = "0 / 500 caracteres";
      resultado.textContent = "Obrigado! Seu comentário será publicado após revisão.";
    } catch (e) {
      resultado.textContent = "Não foi possível enviar agora. Tente novamente em alguns minutos.";
    } finally {
      btnEnviar.disabled = false;
    }
  });

  // Listagem pública (somente aprovados)
  function criarItem(dado) {
    var li = document.createElement("li");

    var avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = (dado.nome || "?").trim().charAt(0).toUpperCase();

    var corpo = document.createElement("div");

    var cabeca = document.createElement("div");
    cabeca.className = "cabeca";

    var nomeEl = document.createElement("strong");
    nomeEl.textContent = dado.nome;
    cabeca.appendChild(nomeEl);

    if (dado.bairro) {
      var bairroEl = document.createElement("span");
      bairroEl.textContent = dado.bairro;
      cabeca.appendChild(bairroEl);
    }

    var etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta-tipo tipo-" + dado.tipo;
    etiqueta.textContent = ROTULOS_TIPO[dado.tipo] || dado.tipo;
    cabeca.appendChild(etiqueta);

    if (dado.criado_em) {
      var data = new Date(dado.criado_em);
      if (!isNaN(data.getTime())) {
        var dataEl = document.createElement("time");
        dataEl.dateTime = data.toISOString();
        dataEl.textContent = data.toLocaleDateString("pt-BR");
        cabeca.appendChild(dataEl);
      }
    }

    var texto = document.createElement("p");
    texto.className = "mensagem";
    texto.textContent = dado.mensagem;

    corpo.appendChild(cabeca);
    corpo.appendChild(texto);
    li.appendChild(avatar);
    li.appendChild(corpo);
    return li;
  }

  async function carregarLista() {
    lista.innerHTML = "";
    statusLista.textContent = "Carregando comentários...";

    var url = window.SUPABASE_CONFIG.url +
      "/rest/v1/depoimentos?select=nome,tipo,mensagem,bairro,criado_em" +
      "&aprovado=eq.true&order=criado_em.desc";
    if (filtroAtual !== "todos") {
      url += "&tipo=eq." + encodeURIComponent(filtroAtual);
    }

    try {
      var resposta = await fetch(url, { headers: cabecalhos() });
      if (!resposta.ok) throw new Error("HTTP " + resposta.status);
      var dados = await resposta.json();

      if (!dados.length) {
        lista.innerHTML = "";
        var vazio = document.createElement("li");
        vazio.className = "estado-vazio";
        vazio.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
        var texto = document.createElement("p");
        texto.textContent = "Ainda não há depoimentos publicados. Seja o primeiro!";
        vazio.appendChild(texto);
        lista.appendChild(vazio);
        statusLista.textContent = "";
        return;
      }
      statusLista.textContent = "";
      dados.forEach(function (dado) {
        lista.appendChild(criarItem(dado));
      });
    } catch (e) {
      statusLista.textContent = "Não foi possível carregar os comentários agora. Tente mais tarde.";
    }
  }

  // Filtro por tipo (botões tipo chip)
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      filtroAtual = chip.getAttribute("data-tipo");
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      carregarLista();
    });
  });

  // Inicialização
  if (!supabaseConfigurado()) {
    desabilitarFormulario("Depoimentos indisponíveis no momento. Tente novamente mais tarde.");
    statusLista.textContent = "Comentários indisponíveis no momento.";
    return;
  }

  carregarLista();
})();
