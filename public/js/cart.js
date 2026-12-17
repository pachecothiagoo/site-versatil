function bagSelect(i, k, field, values, label) {
  return (
    '<select data-line="' +
    k +
    '" data-field="' +
    field +
    '" aria-label="' +
    label +
    " de " +
    i.n +
    '">' +
    (!values.includes(i[field])
      ? '<option value="" disabled selected>Escolha outra opção</option>'
      : "") +
    values
      .map(
        (v) =>
          "<option" +
          (v === i[field] ? " selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
function renderBag(n, sub) {
  drawer.classList.toggle("isEmpty", !n);
  if ($("#checkout").getAttribute("aria-busy") !== "true")
    $("#checkout").textContent = "Enviar pedido no WhatsApp ↗";
  $("#bagQty").textContent = n + " " + (n === 1 ? "peça" : "peças");
  $("#pdfStatus").replaceChildren();
  $("#items").innerHTML = cart
    .map((i, k) => {
      const p = byId(i.id);
      return (
        '<li><img src="' +
        photos[i.id] +
        '" alt=""><div class="lineBody"><div class="lineTop"><strong>' +
        p.n +
        "</strong><b>" +
        brl(i.p * i.q) +
        "</b></div>" +
        '<div class="variants">' +
        bagSelect(
          i,
          k,
          "k",
          p.k.map((c) => C[c][1]),
          "Cor",
        ) +
        bagSelect(i, k, "z", p.z, "Tamanho") +
        "</div>" +
        '<div class="lineBottom"><div class="qty"><button data-d="-1" data-k="' +
        k +
        '" aria-label="Diminuir quantidade de ' +
        p.n +
        '">−</button><span>' +
        i.q +
        '</span><button data-d="1" data-k="' +
        k +
        '" aria-label="Aumentar quantidade de ' +
        p.n +
        '">+</button></div><button class="rm" data-k="' +
        k +
        '" data-rm="1" aria-label="Remover ' +
        p.n +
        '">Remover</button></div>' +
        (i.q > 1
          ? '<div class="each">' + brl(i.p) + " por unidade</div>"
          : "") +
        "</div></li>"
      );
    })
    .join("");
  if (!n)
    $("#items").innerHTML =
      '<li class="empty"><img src="' +
      photos[7] +
      '" alt=""><h2>Seu carrinho está vazio</h2><p>Descubra a coleção ou escolha um look completo.</p><button data-browse="colecao">Ver coleção →</button><button data-browse="look">Compre o look</button></li>';
}
$("#keepShopping").onclick = () => setOpen(false);
$("#items").addEventListener("click", (e) => {
  const button = e.target.closest("[data-browse]");
  if (!button) return;
  setOpen(false);
  if (button.dataset.browse === "colecao") resetAll();
  document.getElementById(button.dataset.browse).scrollIntoView();
});
$("#items").addEventListener("change", (e) => {
  const field = e.target.dataset.field;
  if (!["k", "z"].includes(field)) return;
  const index = Number(e.target.dataset.line),
    i = cart[index];
  i[field] = e.target.value;
  const other = cart.find(
    (v) => v !== i && v.id === i.id && v.k === i.k && v.z === i.z,
  );
  if (other) {
    other.q += i.q;
    cart.splice(index, 1);
  }
  drawCart();
  $("#notice").textContent = other
    ? "Peças iguais agrupadas no carrinho."
    : "Seleção atualizada.";
  const row = cart.indexOf(other || i);
  $("#items")
    .querySelector('[data-line="' + row + '"][data-field="' + field + '"]')
    .focus({ preventScroll: true });
});
document.addEventListener("DOMContentLoaded", () =>
  document.querySelectorAll("#new a").forEach((a) => {
    const p = byId(a.dataset.show);
    const caption = document.createElement("div");
    caption.className = "spotPrice";
    caption.textContent = brl(p.p);
    const action = document.createElement("span");
    action.textContent = "Escolher tamanho";
    caption.appendChild(action);
    a.appendChild(caption);
    a.addEventListener("click", () =>
      requestAnimationFrame(() => {
        const d = document.querySelector("#grid .tile details");
        if (d) {
          d.open = true;
          d.closest(".tile").scrollIntoView({ block: "start" });
        }
      }),
    );
  }),
);

function drawCart() {
  const n = cart.reduce((a, i) => a + i.q, 0);
  const sub = cart.reduce((a, i) => a + i.q * i.p, 0);
  refreshCart(n);
  updatePdfOrder(n);
  $("#count").textContent = n;
  $("#sub").textContent = brl(sub);
  $("#pix").textContent = brl(sub * 0.95);
  const left = FREE - sub;
  $("#shipTxt").textContent = !n
    ? "Frete grátis a partir de R$ 299"
    : left > 0
      ? `Faltam ${brl(left)} para o frete grátis`
      : "Frete grátis liberado";
  $("#shipBar").style.width = Math.min(100, (sub / FREE) * 100) + "%";
  renderBag(n, sub);
  const a = $("#checkout");
  a.setAttribute("aria-disabled", n ? "false" : "true");
  const delivery = shipping(sub);
  const msg =
    "Olá, Versátil! Quero finalizar este pedido:\n" +
    cart
      .map(
        (i) =>
          `${i.q}x ${i.n} (${i.k ? i.k + ", " : ""}${i.z}) - ${brl(i.p * i.q)}`,
      )
      .join("\n") +
    `\nSubtotal: ${brl(sub)}\nNo Pix: ${brl(sub * 0.95)}`;
  a.href = n
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg + delivery)}`
    : "#";
  save();
}
function setOpen(o, added = false) {
  if (o) $(".bagScroll").scrollTop = 0;
  if (o) cartEffect(added);
  else document.querySelectorAll(".flying").forEach((el) => el.remove());
  document.body.classList.toggle("open", o);
  $("#drawer").setAttribute("aria-hidden", String(!o));
  for (const el of document.querySelectorAll("header,main,footer"))
    el.inert = o;
  if (o) {
    window.previousFocus = trigger || document.activeElement;
    $("#closeCart").focus();
  } else window.previousFocus?.focus({ preventScroll: true });
}
