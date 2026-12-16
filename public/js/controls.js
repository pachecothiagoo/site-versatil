$("#filters").addEventListener("click", (e) => {
  if (e.target.closest("[data-s]")) {
    asc = !asc;
    drawFilters();
    drawGrid();
    return;
  }
  const b = e.target.closest("[data-f]");
  if (!b) return;
  filter = b.dataset.f;
  drawFilters();
  drawGrid();
});
document.querySelectorAll("[data-go]").forEach((a) =>
  a.addEventListener("click", () => {
    filter = a.dataset.go;
    drawFilters();
    drawGrid();
  }),
);
$("#grid").addEventListener("click", (e) => {
  const t = e.target.closest(".tile");
  if (!t) return;
  const p = P.find((x) => x.id == t.dataset.id);
  const sw = e.target.closest("[data-c]");
  if (sw) {
    t.querySelector(".sw").dataset.name = C[sw.dataset.c][1];
    selc[p.id] = sw.dataset.c;
    t.querySelectorAll(".g").forEach((u) =>
      u.setAttribute("fill", C[sw.dataset.c][0]),
    );
    t.querySelectorAll("[data-c]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === sw)),
    );
    return;
  }
  const z = e.target.closest("[data-z]");
  if (z) {
    sel[p.id] = z.dataset.z;
    t.querySelectorAll("[data-z]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === z)),
    );
    t.querySelector(".warn").textContent = "";
    return;
  }
  if (!e.target.closest(".add")) return;
  if (!sel[p.id]) {
    t.querySelector(".warn").textContent =
      "Escolha o tamanho antes de adicionar.";
    return;
  }
  const k = C[selc[p.id] || p.k[0]][1];
  const f = cart.find((i) => i.id === p.id && i.z === sel[p.id] && i.k === k);
  f ? f.q++ : cart.push({ id: p.id, n: p.n, p: p.p, z: sel[p.id], k, q: 1 });
  drawCart();
  setOpen(true, true);
});
$("#items").addEventListener("click", (e) => {
  const b = e.target.closest("[data-k]");
  if (!b) return;
  const k = +b.dataset.k;
  if (b.dataset.rm) cart.splice(k, 1);
  else {
    cart[k].q += +b.dataset.d;
    if (cart[k].q < 1) cart.splice(k, 1);
  }
  drawCart();
});
$("#openCart").onclick = () => setOpen(true);
$("#closeCart").onclick = $("#scrim").onclick = () => setOpen(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("open"))
    setOpen(false);
});
