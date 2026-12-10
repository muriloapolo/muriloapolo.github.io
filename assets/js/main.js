const ano = document.querySelector("#ano");

if (ano) {
  ano.textContent = new Date().getFullYear();
}

const links = document.querySelectorAll(".nav a");
const secoes = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window && links.length && secoes.length) {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;

        links.forEach((link) => {
          link.classList.toggle("active", link.hash === `#${entrada.target.id}`);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  secoes.forEach((secao) => observador.observe(secao));
}
