// Menu mobile e acessibilidade (tamanho de fonte e alto contraste).
// Preferências salvas em localStorage, com try/catch para navegadores que bloqueiam o armazenamento.
(function () {
  "use strict";

  var CHAVE_FONTE = "ecoconecta_fonte";
  var CHAVE_CONTRASTE = "ecoconecta_contraste";
  var ESCALAS = [100, 112, 125, 140];

  function ler(chave) {
    try {
      return window.localStorage.getItem(chave);
    } catch (e) {
      return null;
    }
  }

  function gravar(chave, valor) {
    try {
      window.localStorage.setItem(chave, valor);
    } catch (e) {
      // Sem armazenamento: a preferência vale só nesta página.
    }
  }

  // Menu mobile
  var botaoMenu = document.getElementById("menu-toggle");
  var menu = document.getElementById("menu-principal");

  if (botaoMenu && menu) {
    botaoMenu.addEventListener("click", function () {
      var aberto = menu.classList.toggle("aberto");
      botaoMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
    });

    // Fecha o menu ao escolher um item (telas pequenas)
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 767px)").matches) {
          menu.classList.remove("aberto");
          botaoMenu.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // Tamanho da fonte
  var indice = parseInt(ler(CHAVE_FONTE), 10);
  if (isNaN(indice) || indice < 0 || indice >= ESCALAS.length) {
    indice = 0;
  }

  function aplicarFonte() {
    document.documentElement.style.setProperty("--fonte-escala", ESCALAS[indice] + "%");
    gravar(CHAVE_FONTE, String(indice));
  }

  var btnMais = document.getElementById("btn-fonte-mais");
  var btnMenos = document.getElementById("btn-fonte-menos");

  if (btnMais) {
    btnMais.addEventListener("click", function () {
      if (indice < ESCALAS.length - 1) {
        indice++;
        aplicarFonte();
      }
    });
  }
  if (btnMenos) {
    btnMenos.addEventListener("click", function () {
      if (indice > 0) {
        indice--;
        aplicarFonte();
      }
    });
  }
  aplicarFonte();

  // Alto contraste
  var btnContraste = document.getElementById("btn-contraste");

  function aplicarContraste(ativo) {
    document.body.classList.toggle("alto-contraste", ativo);
    if (btnContraste) {
      btnContraste.setAttribute("aria-pressed", ativo ? "true" : "false");
    }
    gravar(CHAVE_CONTRASTE, ativo ? "1" : "0");
  }

  if (btnContraste) {
    btnContraste.addEventListener("click", function () {
      aplicarContraste(!document.body.classList.contains("alto-contraste"));
    });
  }
  aplicarContraste(ler(CHAVE_CONTRASTE) === "1");
})();
