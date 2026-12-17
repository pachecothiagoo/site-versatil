for (const a of document.querySelectorAll('a[href^="#"]'))
  a.addEventListener("click", (e) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({
      behavior: reduced.matches ? "instant" : "smooth",
      block: "start",
    });
    history.replaceState(null, "", a.getAttribute("href"));
  });
const guide = document.createElement("dialog");
guide.id = "guide";
guide.setAttribute("aria-labelledby", "guideTitle");
guide.innerHTML =
  '<div class="guide-top"><img src="' +
  document.querySelector("header img").src +
  '" alt="Versátil"><button class="close" aria-label="Fechar apresentação">×</button></div><small style="color:#c8ad7e">Portinho, Laguna · Desde 2019</small><h2 id="guideTitle">Qual é o seu <i>estilo?</i></h2><p>Escolha um estilo para ver a seleção da Versátil.</p><div class="guide-options">' +
  ["Básico", "Social", "Street", "Surf"]
    .map(
      (s, i) =>
        '<button data-style="' +
        s +
        '"><strong>' +
        s +
        "</strong><span>" +
        ["Todo dia", "Na medida", "Presença", "Perto do mar"][i] +
        " ↗</span></button>",
    )
    .join("") +
  '</div><div class="guide-end"><span></span><button id="skipGuide">Ver toda a coleção →</button></div>';
const guideText = document.createElement("div");
guideText.className = "guideText";
guideText.append(...guide.childNodes);
const cover = document.createElement("div");
cover.className = "cover";
cover.setAttribute("aria-hidden", "true");
cover.innerHTML =
  '<img alt="" src="' +
  document.querySelector("#look>img").src +
  '"><span>Do centro à orla.</span>';
guide.append(cover, guideText);
document.body.append(guide);
$("#findPiece").onclick = () => {
  $("#search").focus({ preventScroll: true });
  $("#colecao").scrollIntoView({ block: "start" });
};
document.querySelector(".brand-line")?.remove();
const revisit = document.createElement("button");
revisit.id = "guideAgain";
revisit.textContent = "Encontre seu estilo ↗";
document.querySelector("footer").append(revisit);
function showGuide() {
  if (!guide.open) guide.showModal();
  guide.style.transformOrigin = "50% 55%";
}
function finishGuide(style) {
  guide.close();
  if (style) {
    resetAll();
    styleChoice.value = style;
    drawGrid();
    document
      .querySelector("#colecao")
      .scrollIntoView({ behavior: reduced.matches ? "instant" : "smooth" });
  }
}
guide.querySelector(".close").onclick = () => finishGuide();
guide.querySelector("#skipGuide").onclick = () => {
  finishGuide();
  document
    .querySelector("#colecao")
    .scrollIntoView({ behavior: reduced.matches ? "instant" : "smooth" });
};
guide
  .querySelectorAll("[data-style]")
  .forEach((b) => (b.onclick = () => finishGuide(b.dataset.style)));
revisit.onclick = showGuide;
setTimeout(showGuide, 350);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) showGuide();
});
const brand = document.createElement("div");
brand.className = "brand-line";
brand.innerHTML =
  "<span>Versátil · Moda masculina</span><span>Portinho / Laguna — SC</span><span>Desde 2019</span>";
document.querySelector("footer").before(brand);
const scene = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        scene.unobserve(entry.target);
        if (reduced.matches) continue;
        const children = entry.target.querySelectorAll(
          ":scope > div > h2,:scope > div > p,:scope > figure,:scope > img,:scope > form > h2",
        );
        children.forEach((el, i) =>
          move(
            el,
            [
              {
                opacity: 0.25,
                translate: "0 16px",
                clipPath: "inset(0 0 12% 0)",
              },
              { opacity: 1, translate: "0 0", clipPath: "inset(0 0 0 0)" },
            ],
            240,
            Math.min(i, 2) * 24,
          ),
        );
      }
  },
  { threshold: 0.16 },
);
document
  .querySelectorAll("#look,#historia,#loja,.social")
  .forEach((el) => scene.observe(el));
const sectionTrack = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting)
        document.querySelectorAll('nav a[href^="#"]').forEach((a) => {
          if (a.hash === "#" + e.target.id)
            a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
  },
  { rootMargin: "-20% 0px -55% 0px" },
);
document
  .querySelectorAll("section[id]")
  .forEach((s) => sectionTrack.observe(s));
if (!reduced.matches)
  document
    .querySelectorAll(".hero small,.hero h1,.hero .actions")
    .forEach((el, i) =>
      move(
        el,
        [
          { opacity: 0, translate: "0 12px" },
          { opacity: 1, translate: "0 0" },
        ],
        220,
        i * 30,
      ),
    );
const mobileNav = $("header nav");
mobileNav.id = "sections";
const toggleNav = document.createElement("button");
toggleNav.id = "menuToggle";
toggleNav.setAttribute("aria-label", "Menu");
toggleNav.setAttribute("aria-controls", "sections");
$("header").prepend(toggleNav);
function toggleSections(open) {
  mobileNav.classList.toggle("expanded", open);
  toggleNav.setAttribute("aria-expanded", String(open));
  toggleNav.innerHTML =
    '<svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" stroke-width="1.6"><path d="' +
    (open ? "M4 4L18 18M4 18L18 4" : "M1 5H21M1 11H21M1 17H15") +
    '"/></svg>';
  if (open)
    move(
      mobileNav,
      [
        { opacity: 0.6, translate: "0 -6px" },
        { opacity: 1, translate: "0 0" },
      ],
      160,
    );
}
toggleSections(false);
toggleNav.onclick = () =>
  toggleSections(!mobileNav.classList.contains("expanded"));
document.addEventListener("click", (e) => {
  if (mobileNav.classList.contains("expanded") && !e.composedPath().includes(toggleNav))
    toggleSections(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mobileNav.classList.contains("expanded")) {
    toggleSections(false);
    toggleNav.focus();
  }
});
matchMedia("(max-width:760px)").addEventListener("change", () =>
  toggleSections(false),
);
