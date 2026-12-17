const $ = (s) => document.querySelector(s);
const brl = (n) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
let cart = [],
  filter = "Tudo",
  sel = {},
  selc = {},
  asc = false;
try {
  cart = JSON.parse(localStorage.getItem("versatil-cart") || "[]");
} catch (e) {
  cart = [];
}
if (catalogAvailable && location.protocol !== "file:") {
  for (const item of cart) {
    const product = P.find((p) => p.id === item.id);
    if (product) item.p = product.p;
  }
}
const save = () => {
  try {
    localStorage.setItem("versatil-cart", JSON.stringify(cart));
  } catch (e) {}
};

const norm = (v) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const order = [4, 7, 8, 1, 9, 6, 5, 2, 12, 3, 10, 14, 13, 15, 11, 16, 17, 18];
P.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
const cats = ["Tudo", ...new Set(P.map((p) => p.c))];
function drawFilters() {
  $("#filters").innerHTML =
    cats
      .map(
        (c) =>
          `<button data-f="${c}" aria-pressed="${c === filter}">${c}</button>`,
      )
      .join("") +
    `<button data-s="1" aria-pressed="${asc}" style="margin-left:auto">Menor preço primeiro</button>`;
}
function drawGrid() {
  let L = P.filter((p) => filter === "Tudo" || p.c === filter);
  L = L.filter((p) =>
    norm(p.n + " " + p.c).includes(norm($("#search").value.trim())),
  );
  L = applyFilters(L);
  if (!L.length) {
    $("#grid").innerHTML =
      '<p>Nenhuma peça encontrada. <button id="reset"><u>Ver tudo</u></button></p>';
    $("#reset").onclick = resetAll;
    return;
    void (() => {
      filter = "Tudo";
      $("#search").value = "";
      drawFilters();
      drawGrid();
    });
    return;
  }
  if (asc) L = [...L].sort((a, b) => a.p - b.p);
  document.querySelectorAll(".tile").forEach((t) => observer.unobserve(t));
  $("#grid").innerHTML = L.map((p) => {
    const ck = selc[p.id] || p.k[0];
    return `
  <article class="tile" data-id="${p.id}">
    <button class="plate" aria-label="Ampliar ${p.n}"><img loading="lazy" src="${photos[p.id]}" alt="${p.n}"></button>
    <div class="info"><h3>${p.n}</h3>
    <div class="price" style="margin-top:10px">${brl(p.p)}<small>${brl(p.p * 0.95)} no Pix</small><small>até 12x de ${brl(p.p / 12)}</small></div>
<details><summary class="quick" aria-label="Opções de compra"></summary>    <div class="sw" data-name="${C[ck][1]}" role="group" aria-label="Cor">${p.k.map((c) => `<button data-c="${c}" style="background:${C[c][0]}" title="${C[c][1]}" aria-label="${C[c][1]}" aria-pressed="${c === ck}"></button>`).join("")}</div>
    ${guidance(p)}<div class="sizes" role="group" aria-label="Tamanho">${p.z.map((z) => `<button data-z="${z}" aria-pressed="${sel[p.id] === z}">${z}</button>`).join("")}</div>
    <p class="stock">${inventory(p)}</p><button class="add slant">Adicionar ao carrinho</button>
    <p>Consulte o prazo de troca com a equipe.</p><p class="warn" aria-live="polite"></p>
  </details><button class="buy">Escolher tamanho</button></div></article>`;
  }).join("");
  document.querySelectorAll(".tile").forEach((t) => observer.observe(t));
}
