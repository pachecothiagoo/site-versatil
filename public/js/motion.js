const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const ease = "cubic-bezier(.2,.68,.28,1)";
const runs = new WeakMap();
function move(el, frames, ms, delay = 0) {
  if (!el || reduced.matches) return;
  runs.get(el)?.cancel();
  const a = el.animate(frames, {
    duration: ms,
    easing: ease,
    delay,
    fill: "backwards",
  });
  runs.set(el, a);
  return a;
}
reduced.onchange = () => {
  if (reduced.matches) document.getAnimations().forEach((a) => a.cancel());
};
const observer = new IntersectionObserver((entries) => {
  let i = 0;
  for (const e of entries)
    if (e.isIntersecting) {
      observer.unobserve(e.target);
      move(
        e.target,
        [
          { opacity: 0.55, translate: "0 7px" },
          { opacity: 1, translate: "0 0" },
        ],
        155,
        Math.min(3, i++) * 26,
      );
    }
});
function reveal() {
  document
    .querySelectorAll(".band span,.tile,#pieces label,.social>div")
    .forEach((el) => observer.observe(el));
}
let trigger,
  anchor,
  adds = 0;
function point(el) {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}
function origin(el, xy) {
  const x = el === dlg ? (innerWidth - el.offsetWidth) / 2 : el.offsetLeft;
  const y = el === dlg ? (innerHeight - el.offsetHeight) / 2 : el.offsetTop;
  el.style.transformOrigin = xy[0] - x + "px " + (xy[1] - y) + "px";
}
const drawer = $("#drawer");
document.addEventListener(
  "click",
  (e) => {
    const el = e.target.closest("button,summary,a");
    if (!el) return;
    trigger = el;
    anchor = point(el);
    if (el.matches(".add,.cta,.buy,.go,.play,.plate,.seller,#cartJump")) {
      move(
        el,
        [
          { scale: "1" },
          { scale: "1.016 .95", offset: 0.25 },
          { scale: ".996 1.012", offset: 0.7 },
          { scale: "1" },
        ],
        160,
      );
    }
    if (el.matches("summary,.buy")) {
      const d =
        el.closest("details") || el.closest(".info").querySelector("details");
      if (!d.open)
        requestAnimationFrame(() => {
          if (!d.open) return;
          for (const child of d.children)
            if (child.tagName !== "SUMMARY") {
              child.style.transformOrigin =
                (el.matches(".quick") ? "right" : "left") + " top";
              move(
                child,
                [
                  { opacity: 0.3, scale: ".985 .94" },
                  { opacity: 1, scale: "1" },
                ],
                125,
              );
            }
        });
    }
  },
  true,
);
function openMedia() {
  dlg.showModal();
  origin(dlg, anchor || [innerWidth / 2, innerHeight / 2]);
  if (!reduced.matches)
    move(
      $("#media"),
      [
        { opacity: 0.65, scale: ".965" },
        { opacity: 1, scale: "1.008", offset: 0.8 },
        { opacity: 1, scale: "1" },
      ],
      180,
    );
}
dlg.onclose = () => {
  const video = $("#media video");
  if (video) video.pause();
  setTimeout(
    () => {
      if (!dlg.open) $("#media").replaceChildren();
    },
    reduced.matches ? 0 : 150,
  );
};
function cartEffect(added) {
  origin(drawer, anchor || point($("#openCart")));
  $("#notice").replaceChildren();
  if (!added) return;
  const item = trigger?.closest(".tile");
  const name = item
    ? item.querySelector("h3").textContent + " no carrinho"
    : "As três peças foram adicionadas";
  $("#notice").innerHTML =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 12 5 5L20 6"/></svg>';
  $("#notice").append(name);
  $(".bagScroll").scrollTop = 0;
  const fast = adds++ > 0;
  move(
    $("#notice svg"),
    [{ scale: ".7" }, { scale: "1.12", offset: 0.72 }, { scale: "1" }],
    fast ? 95 : 165,
    55,
  );
  move(
    $("#count"),
    [{ translate: "0 4px" }, { translate: "0 -2px" }, { translate: "0 0" }],
    125,
    65,
  );
  move(
    $("#openCart svg"),
    [
      { rotate: "0deg" },
      { rotate: "-9deg" },
      { rotate: "5deg" },
      { rotate: "0deg" },
    ],
    150,
    70,
  );
  move(
    $("#pix"),
    [
      { opacity: 0.5, translate: "0 3px" },
      { opacity: 1, translate: "0 0" },
    ],
    120,
    70,
  );
  if (fast || reduced.matches || !anchor) return;
  const img = document.createElement("img");
  img.alt = "";
  img.className = "flying";
  img.src = (item || $("#look")).querySelector("img").src;
  const [x, y] = anchor,
    [tx, ty] = point($("#openCart"));
  img.style.left = x - 19 + "px";
  img.style.top = y - 23 + "px";
  document.body.append(img);
  const dx = tx - x,
    dy = ty - y;
  const a = move(
    img,
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      return {
        transform:
          "translate(" +
          (dx * t - 45 * Math.sin(Math.PI * t)) +
          "px," +
          (dy * t - 60 * Math.sin(Math.PI * t)) +
          "px) scale(" +
          (1 - 0.78 * t) +
          ")",
        opacity: 1 - t * t,
      };
    }),
    225,
  );
  a.onfinish = a.oncancel = () => img.remove();
}
function refreshCart(n) {
  document.body.classList.toggle("has-cart", n > 0);
  $("#cartJump").textContent = "Ver carrinho (" + n + ")";
  $("#openCart").setAttribute("aria-label", "Abrir carrinho, " + n + " peças");
  $("#checkout").tabIndex = n ? 0 : -1;
  $("#next").textContent = n
    ? "Confirme a entrega e o pagamento com a equipe."
    : "";
  $("#notice").replaceChildren();
}
$("#cartJump").onclick = () => setOpen(true);
$("#items").addEventListener("click", (e) => {
  const b = e.target.closest("[data-k]");
  if (!b) return;
  const target = $("#items").querySelector(
    '[data-k="' +
      b.dataset.k +
      '"]' +
      (b.dataset.d ? '[data-d="' + b.dataset.d + '"]' : "[data-rm]"),
  );
  (target || $("#closeCart")).focus({ preventScroll: true });
  move($("#sub"), [{ opacity: 0.65 }, { opacity: 1 }], 80);
});
$("#checkout").addEventListener("click", (e) => {
  if (!cart.length) {
    e.preventDefault();
    return;
  }
  $("#next").textContent =
    "Confira as peças e envie a mensagem no WhatsApp. O pedido ainda depende da confirmação da loja.";
});
$("#feed").addEventListener("click", () => {
  const msg = $("#loading");
  msg.textContent = "Carregando Instagram…";
  const frame = $("#embed iframe");
  frame.onload = () =>
    (msg.textContent = "Se o feed não aparecer, abra o perfil acima.");
  setTimeout(() => {
    msg.textContent = "Se o feed não aparecer, abra o perfil acima.";
  }, 3500);
});
let startX;
$("#media").addEventListener(
  "touchstart",
  (e) => {
    startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  },
  { passive: true },
);
$("#media").addEventListener(
  "touchend",
  (e) => {
    const stage = $(".stage");
    if (!stage || startX == null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) < 48) return;
    const buttons = [...document.querySelectorAll(".angles button")];
    const next =
      buttons[
        buttons.indexOf($(".angles [aria-pressed=true]")) - Math.sign(dx)
      ];
    if (next) next.click();
    else
      move(
        stage,
        [
          { translate: "0" },
          { translate: Math.sign(dx) * 12 + "px" },
          { translate: "0" },
        ],
        155,
      );
  },
  { passive: true },
);
$("#media").addEventListener("click", (e) => {
  if (e.target.matches(".angles button"))
    move($(".stage img"), [{ opacity: 0.65 }, { opacity: 1 }], 105);
});
reveal();
