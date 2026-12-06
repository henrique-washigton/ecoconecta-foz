// Interface: menu mobile, tamanho da fonte, alto contraste, cabeçalho fixo,
// botão voltar ao topo e animações ao rolar. Preferências em localStorage (com try/catch).
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var CHAVE_FONTE = "ecoconecta_fonte";
  var CHAVE_CONTRASTE = "ecoconecta_contraste";
  var ESCALAS = [100, 112, 125, 140];
  var reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 767px)").matches) {
          menu.classList.remove("aberto");
          botaoMenu.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // Cabeçalho que encolhe ao rolar
  var cabecalho = document.getElementById("cabecalho");
  var botaoTopo = document.getElementById("voltar-topo");

  function aoRolar() {
    var y = window.scrollY || window.pageYOffset;
    if (cabecalho) {
      cabecalho.classList.toggle("encolhido", y > 60);
    }
    if (botaoTopo) {
      botaoTopo.classList.toggle("visivel", y > 600);
    }
  }

  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  if (botaoTopo) {
    botaoTopo.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduzirMovimento ? "auto" : "smooth" });
    });
  }

  // Animações ao rolar
  var elementos = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduzirMovimento) {
    var observador = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visivel");
          obs.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12 });

    elementos.forEach(function (el) {
      observador.observe(el);
    });
  } else {
    // Sem suporte ou com movimento reduzido: mostra tudo de imediato.
    elementos.forEach(function (el) {
      el.classList.add("visivel");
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
