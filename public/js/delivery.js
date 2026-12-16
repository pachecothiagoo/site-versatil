$("#freight").onsubmit = (e) => {
  e.preventDefault();
  drawCart();
};
$("#cep").oninput = () => {
  const t = $("#cep"),
    digits = t.value.replace(/\D/g, "").slice(0, 8);
  t.value = digits.replace(/^(\d{5})(\d)/, "$1-$2");
  drawCart();
};
function shipping(sub) {
  const cep = $("#cep").value.replace(/\D/g, "");
  const valid = /^[0-9]{8}$/.test(cep) && cep !== "00000000";
  const region = cep.startsWith("88790") ? 0 : /^8[89]/.test(cep) ? 1 : 2;
  const cost = sub >= FREE ? 0 : [9.9, 17.9, 29.9][region];
  $("#estimate").textContent =
    !valid || !sub
      ? cep.length === 8 && !valid
        ? "Confira o CEP."
        : ""
      : "Simulação · " +
        brl(cost) +
        " · " +
        ["1 a 2", "2 a 5", "5 a 10"][region] +
        " dias úteis. Total com frete " +
        brl(sub + cost) +
        " ou " +
        brl(sub * 0.95 + cost) +
        " no Pix.";
  return valid ? "\nConfirmar frete e prazo para o CEP " + cep : "";
}
$("#feed").onclick = () => {
  $("#embed").innerHTML =
    '<iframe loading="lazy" title="Instagram da Versátil" src="https://www.instagram.com/lojaversatil013/embed/" width="100%" height="420" style="border:0"></iframe>';
  $("#feed").hidden = true;
};
for (const el of document.querySelectorAll("[data-talk]"))
  el.href = talk(el.dataset.talk);
