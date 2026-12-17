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
const searchPanel = $("#quickSearch");
const findButton = $("#findPiece");
const quickInput = searchPanel.querySelector("input");
findButton.setAttribute("aria-controls", searchPanel.id);
findButton.setAttribute("aria-expanded", "false");
let searchExit;
function toggleSearch(open) {
  searchExit?.cancel();
  findButton.setAttribute("aria-expanded", String(open));
  searchPanel.inert = !open;
  if (open) {
    searchPanel.hidden = false;
    quickInput.value = $("#search").value;
    quickInput.focus();
  }
  const frames = [{ clipPath: "inset(0 0 0 90%)" }, { clipPath: "inset(0)" }];
  searchExit = move(searchPanel, open ? frames : frames.reverse(), 150);
  if (!open) {
    if (searchExit)
      searchExit.finished.then(
        () => (searchPanel.hidden = true),
        () => {
          if (reduced.matches && searchPanel.inert) searchPanel.hidden = true;
        },
      );
    else searchPanel.hidden = true;
  }
}
findButton.onclick = () =>
  toggleSearch(findButton.getAttribute("aria-expanded") !== "true");
quickInput.oninput = () => {
  $("#search").value = quickInput.value;
  drawGrid();
};
searchPanel.onsubmit = (e) => {
  e.preventDefault();
  toggleSearch(false);
  $("#search").focus({ preventScroll: true });
  $("#colecao").scrollIntoView({ block: "start" });
};
searchPanel.onkeydown = (e) => {
  if (e.key === "Escape") {
    e.preventDefault();
    toggleSearch(false);
    findButton.focus();
  }
};
document.addEventListener("click", (e) => {
  if (
    !searchPanel.hidden &&
    !searchPanel.contains(e.target) &&
    !findButton.contains(e.target)
  )
    toggleSearch(false);
});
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
  runs.get(mobileNav)?.cancel();
  if (
    !open &&
    mobileNav.classList.contains("expanded") &&
    !reduced.matches &&
    innerWidth <= 760
  ) {
    mobileNav.inert = true;
    const exit = move(
      mobileNav,
      [
        { scale: "1", opacity: 1 },
        { scale: ".97 .92", opacity: 0 },
      ],
      120,
    );
    exit.finished.then(
      () => {
        mobileNav.classList.remove("expanded");
        mobileNav.inert = false;
      },
      () => {
        if (reduced.matches) {
          mobileNav.classList.remove("expanded");
          mobileNav.inert = false;
        }
      },
    );
  } else {
    mobileNav.inert = false;
    mobileNav.classList.toggle("expanded", open);
  }
  toggleNav.setAttribute("aria-expanded", String(open));
  toggleNav.innerHTML =
    '<svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" stroke-width="1.6"><path d="' +
    (open ? "M4 4L18 18M4 18L18 4" : "M1 5H21M1 11H21M1 17H15") +
    '"/></svg>';
  if (open)
    move(
      mobileNav,
      [
        { opacity: 0.6, scale: ".97 .92" },
        { opacity: 1, translate: "0 0" },
      ],
      160,
    );
}
toggleSections(false);
toggleNav.onclick = () =>
  toggleSections(toggleNav.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (e) => {
  if (
    mobileNav.classList.contains("expanded") &&
    !e.composedPath().includes(toggleNav)
  )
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

const sectionInk = $(".sectionInk");
function positionInk() {
  const active = mobileNav.querySelector("[aria-current]");
  sectionInk.style.transform = active?.offsetWidth
    ? "translateX(" +
      active.offsetLeft +
      "px) scaleX(" +
      active.offsetWidth +
      ")"
    : "scaleX(0)";
}
new MutationObserver(positionInk).observe(mobileNav, {
  attributes: true,
  subtree: true,
  attributeFilter: ["aria-current"],
});
new ResizeObserver(positionInk).observe(mobileNav);
document.fonts.ready.then(positionInk);

const pageProgress = $(".pageProgress");
let progressFrame;
function scheduleProgress() {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    progressFrame = 0;
    const range = document.documentElement.scrollHeight - innerHeight;
    const fraction = range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0;
    pageProgress.style.transform = "scaleX(" + fraction + ")";
  });
}
window.addEventListener("scroll", scheduleProgress, { passive: true });
window.addEventListener("resize", scheduleProgress);
new ResizeObserver(scheduleProgress).observe(document.body);
scheduleProgress();

const heroLink = $(".hero .cta");
const arrow = heroLink.querySelector("span");
const fineMotion = matchMedia(
  "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
);
heroLink.onpointermove = (e) => {
  if (!fineMotion.matches || e.pointerType !== "mouse") return;
  const r = heroLink.getBoundingClientRect();
  arrow.style.translate =
    ((e.clientX - r.left) / r.width - 0.5) * 6 +
    "px " +
    ((e.clientY - r.top) / r.height - 0.5) * 4 +
    "px";
};
heroLink.onpointerleave = fineMotion.onchange = () =>
  arrow.style.removeProperty("translate");
