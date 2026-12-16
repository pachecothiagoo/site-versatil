const backs = [
  "",
  "./assets/images/b1-6.jpg",
  "./assets/images/b3-1.jpg",
  "./assets/images/b1-3.jpg",
  "./assets/images/b1-4.jpg",
  "./assets/images/b3-2.jpg",
  "./assets/images/b1-7.jpg",
  "./assets/images/b1-2.jpg",
  "./assets/images/b2-1.jpg",
  "./assets/images/b2-2.jpg",
  "./assets/images/b2-3.jpg",
  "./assets/images/b3-3.jpg",
  "./assets/images/b2-4.jpg",
  "./assets/images/b3-4.jpg",
  "./assets/images/b2-7.jpg",
  "./assets/images/b2-9.jpg",
  "./assets/images/b3-5.jpg",
  "./assets/images/b2-8.jpg",
  "./assets/images/b3-6.jpg",
];
const styles = {
  Básico: [1, 3, 4, 8, 9, 17, 18],
  Social: [4, 5, 6, 7, 8, 10, 18],
  Street: [2, 9, 11, 14, 15, 16, 17],
  Surf: [1, 2, 7, 12, 13],
};
const drops = [7, 8, 18, 4];
const byId = (id) => P.find((p) => p.id == id);
const talk = (t) =>
  "https://wa.me/" +
  WHATSAPP +
  "?text=" +
  encodeURIComponent("Olá, Versátil! " + t);
const link = (label, text) =>
  '<a target="_blank" rel="noopener" href="' +
  talk(text) +
  '">' +
  label +
  "</a>";
const size = $("#size"),
  color = $("#color"),
  styleChoice = $("#styleChoice");
function options(values) {
  return values.map((v) => "<option>" + v + "</option>").join("");
}
size.innerHTML += options([...new Set(P.flatMap((p) => p.z))]);
color.innerHTML += [...new Set(P.flatMap((p) => p.k))]
  .map((k) => '<option value="' + k + '">' + C[k][1] + "</option>")
  .join("");
styleChoice.innerHTML += options(Object.keys(styles));
function applyFilters(list) {
  const st = styleChoice.value;
  const visible = list.filter(
    (p) =>
      (!st || styles[st].includes(p.id)) &&
      (!size.value || p.z.includes(size.value)) &&
      (!color.value || p.k.includes(color.value)),
  );
  for (const p of visible) {
    if (color.value) selc[p.id] = color.value;
    if (size.value) sel[p.id] = size.value;
  }
  return visible;
}
function resetAll() {
  size.value = color.value = styleChoice.value = $("#search").value = "";
  filter = "Tudo";
  asc = false;
  sel = {};
  selc = {};
  drawFilters();
  drawGrid();
}
$("#clear").onclick = resetAll;
for (const field of [size, color, styleChoice])
  field.onchange = () => {
    sel = {};
    selc = {};
    drawGrid();
  };
$("#new").innerHTML = drops
  .map(
    (id, index) =>
      '<a href="#colecao" data-show="' +
      id +
      '"><img loading="lazy" src="' +
      photos[id] +
      '" alt=""><span><small>0' +
      (index + 1) +
      "</small>" +
      byId(id).n +
      '</span><b aria-hidden="true">↗</b></a>',
  )
  .join("");
$("#new").onclick = (e) => {
  const a = e.target.closest("[data-show]");
  if (a) {
    resetAll();
    $("#search").value = byId(a.dataset.show).n;
    drawGrid();
  }
};
const look = [7, 8, 18].map(byId);
$("#pieces").innerHTML = look
  .map(
    (p) =>
      '<label><img loading="lazy" src="' +
      photos[p.id] +
      '" alt=""><span>' +
      p.n +
      "<br>" +
      brl(p.p) +
      " · " +
      C[p.k[0]][1] +
      '</span><select required aria-label="Tamanho de ' +
      p.n +
      '"><option value="">Tam.</option>' +
      options(p.z) +
      "</select></label>",
  )
  .join("");
$("#totalLook").textContent = brl(look.reduce((n, p) => n + p.p, 0));
$("#bundle").onsubmit = (e) => {
  e.preventDefault();
  look.forEach((p, j) => {
    const k = C[p.k[0]][1],
      z = $("#pieces").querySelectorAll("select")[j].value;
    const f = cart.find((i) => i.id === p.id && i.z === z && i.k === k);
    if (f) f.q++;
    else cart.push({ id: p.id, n: p.n, p: p.p, z, k, q: 1 });
  });
  drawCart();
  setOpen(true, true);
};
function guidance(p) {
  const pants = p.z === PANTS,
    belt = p.z === BELT;
  const tip = belt
    ? "Meça da fivela até o furo que usa."
    : pants
      ? "Meça a cintura de uma peça que veste bem e multiplique a largura por dois."
      : "Passe a fita ao redor do peito, abaixo das axilas, sem apertar.";
  const ranges = belt
    ? p.z
    : pants
      ? ["76–79", "80–83", "84–87", "88–91"]
      : ["88–95", "96–103", "104–111", "112–119"];
  const fit =
    p.id === 2
      ? "Amplo"
      : p.n.includes("Slim")
        ? "Ajustado"
        : belt
          ? "Comprimento útil"
          : pants
            ? "Cintura"
            : "Peito";
  return (
    '<details class="measure"><summary>Guia de medidas</summary><p>' +
    tip +
    "</p><p>" +
    fit +
    " · referência em cm</p><table>" +
    p.z
      .map((z, i) => "<tr><th>" + z + "</th><td>" + ranges[i] + "</td></tr>")
      .join("") +
    "</table><p>Medidas aproximadas. Confirme o caimento com a equipe.</p></details>"
  );
}
function inventory(p) {
  const z = sel[p.id],
    k = selc[p.id] || p.k[0];
  const count = 1 + ((p.id + p.z.indexOf(z) + p.k.indexOf(k)) % 6);
  return (
    (z
      ? "Estoque ilustrativo · " +
        (count < 3
          ? "Últimas unidades (" + count + ")"
          : count + " disponíveis")
      : "Selecione o tamanho para ver o estoque") +
    "<br>" +
    link(
      "Consultar vendedor ↗",
      "Quero conferir estoque, medidas, troca e um vídeo de " +
        p.n +
        " em " +
        C[k][1] +
        (z ? ", tamanho " + z : "") +
        ".",
    )
  );
}
$("#grid").addEventListener("click", (e) => {
  const tile = e.target.closest(".tile");
  if (tile && e.target.closest("[data-c],[data-z]"))
    tile.querySelector(".stock").innerHTML = inventory(byId(tile.dataset.id));
});
function gallery(p) {
  $("#caption").textContent = p.n + " · Imagens ilustrativas";
  $("#media").innerHTML =
    '<div class="stage"><img alt="' +
    p.n +
    '"></div><div class="angles"><button>Frente</button><button>Costas</button><button>Detalhe</button></div>';
  const buttons = document.querySelectorAll(".angles button");
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        const img = $(".stage img");
        img.src = i === 1 ? backs[p.id] : photos[p.id];
        img.style.transform = i === 2 ? "scale(2.2)" : "none";
        buttons.forEach((x) => x.setAttribute("aria-pressed", x === b));
      }),
  );
  if (p.id === 18) buttons[1].textContent = "Fivela";
  buttons[0].click();
  openMedia();
}
