$("#original").onclick = () => {
  $("#caption").textContent = "Equipe Versátil • Foto original";
  $("#media").innerHTML =
    '<img src="./assets/images/original.jpg" alt="Equipe na premiação">';
  openMedia();
};
$("#grid").addEventListener("click", (e) => {
  if (e.target.closest(".buy")) {
    const d = e.target.closest(".tile").querySelector("details");
    d.open = true;
    d.querySelector("summary").focus();
    d.parentElement.scrollIntoView({ block: "nearest" });
  }
});
$("#search").oninput = drawGrid;
const dlg = $("dialog");
dlg.onclose = () => $("#media").replaceChildren();
dlg.onclick = (e) => {
  if (e.target === dlg) dlg.close();
};
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-film],.plate");
  if (!btn) return;
  const film = btn.dataset.film;
  const el = document.createElement(film ? "video" : "img");
  if (film) {
    el.src = films[film];
    el.controls = true;
    el.playsInline = true;
    $("#caption").textContent =
      film === "look" ? "Do centro à orla" : "Versátil • Portinho";
  } else {
    return gallery(byId(btn.closest(".tile").dataset.id));
  }
  $("#media").replaceChildren(el);
  openMedia();
  if (film) el.play().catch(() => {});
});

$("#wa").href = `https://wa.me/${WHATSAPP}`;
