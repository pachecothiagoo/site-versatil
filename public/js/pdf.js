let pdfStamp = null,
  pdfDownloaded = "",
  pdfBusy = false;
function pdfSnapshot() {
  const items = cart.map((i) => ({
    id: i.id,
    n: i.n,
    p: i.p,
    z: i.z,
    k: i.k,
    q: i.q,
  }));
  const name = $("#buyerName").value.trim(),
    cep = $("#cep").value.replace(/\D/g, "");
  const signature = JSON.stringify({ items, name, cep });
  if (!pdfStamp || pdfStamp.signature !== signature) {
    const date = new Date();
    const nonce = crypto.getRandomValues(new Uint8Array(3));
    const ref =
      "V-" +
      date.getFullYear().toString().slice(-2) +
      String(date.getMonth() + 1).padStart(2, "0") +
      String(date.getDate()).padStart(2, "0") +
      "-" +
      Array.from(nonce, (b) => b.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
    pdfStamp = { signature, ref, date, items, name, cep };
  }
  return pdfStamp;
}
function updatePdfOrder(n) {
  $("#checkout").setAttribute("aria-busy", String(pdfBusy));
  if (!n) {
    $("#pdfStatus").textContent = "";
    pdfDownloaded = "";
  } else if (pdfStamp && pdfStamp.signature !== pdfSnapshot().signature)
    $("#pdfStatus").textContent =
      "Pedido atualizado. O PDF será gerado ao enviar.";
}
async function pdfImage(src, w, h, background = "#f0ebe2") {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, w, h);
  const scale = Math.min(w / img.width, h / img.height);
  ctx.drawImage(
    img,
    (w - img.width * scale) / 2,
    (h - img.height * scale) / 2,
    img.width * scale,
    img.height * scale,
  );
  return c.toDataURL("image/jpeg", 0.88);
}
async function createOrderPdf(order) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const money = (v) => brl(v).replace(/\s/g, " ");
  const logo = await pdfImage(
    document.querySelector("header img").src,
    420,
    260,
    "#1c1914",
  );
  let y;
  const pageHeader = () => {
    doc.setFillColor(28, 25, 20);
    doc.rect(0, 0, 210, 29, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.setTextColor(232, 210, 166);
    doc.text("VERSÁTIL", 15, 13);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("MODA MASCULINA | PORTINHO, LAGUNA", 15, 20);
    // Preserve the original brand image on a dark plate.
    doc.addImage(logo, "JPEG", 166, 3, 29, 22);
    doc.setTextColor(36, 31, 24);
    doc.setFontSize(17);
    doc.text("Resumo do pedido", 15, 41);
    doc.setFontSize(9);
    doc.text(order.ref, 195, 40, { align: "right" });
    doc.setTextColor(96, 85, 67);
    doc.setFontSize(8);
    doc.text("Gerado em " + order.date.toLocaleString("pt-BR"), 15, 48);
    const person = order.name
      ? "Cliente: " + order.name
      : "Cliente: não informado";
    const personal = doc.splitTextToSize(person, 175);
    doc.text(personal, 15, 56);
    y = 58 + personal.length * 4;
    if (order.cep) {
      doc.text("CEP: " + order.cep.replace(/^(\d{5})(\d{3})$/, "$1-$2"), 15, y);
      y += 7;
    } else y += 3;
    doc.setFillColor(239, 232, 219);
    doc.rect(15, y, 180, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(60, 49, 32);
    doc.text("PRODUTO / VARIAÇÃO", 18, y + 5.3);
    doc.text("QTD.", 135, y + 5.3, { align: "center" });
    doc.text("UNITÁRIO", 161, y + 5.3, { align: "right" });
    doc.text("TOTAL", 192, y + 5.3, { align: "right" });
    y += 12;
  };
  pageHeader();
  for (const i of order.items) {
    if (y + 33 > 266) {
      doc.addPage();
      pageHeader();
    }
    const photo = await pdfImage(photos[i.id], 200, 250);
    doc.addImage(photo, "JPEG", 17, y, 19, 25);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(36, 31, 24);
    const title = doc.splitTextToSize(i.n, 87);
    doc.text(title, 41, y + 5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(92, 80, 62);
    doc.text(
      doc.splitTextToSize("Cor: " + i.k + " | Tamanho: " + i.z, 85),
      41,
      y + 6 + title.length * 4.5,
    );
    doc.setFontSize(9);
    doc.setTextColor(36, 31, 24);
    doc.text(String(i.q), 135, y + 10, { align: "center" });
    doc.text(money(i.p), 161, y + 10, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.text(money(i.p * i.q), 192, y + 10, { align: "right" });
    doc.setDrawColor(218, 208, 190);
    doc.line(15, y + 29, 195, y + 29);
    y += 34;
  }
  if (y + 72 > 270) {
    doc.addPage();
    pageHeader();
  }
  const subtotal = order.items.reduce((v, i) => v + i.p * i.q, 0);
  const valid = /^\d{8}$/.test(order.cep) && order.cep !== "00000000";
  const region = order.cep.startsWith("88790")
    ? 0
    : /^8[89]/.test(order.cep)
      ? 1
      : 2;
  const freight = valid
    ? subtotal >= FREE
      ? 0
      : [9.9, 17.9, 29.9][region]
    : null;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(36, 31, 24);
  const line = (label, value, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(label, 91, y + 4);
    doc.text(value, 192, y + 4, { align: "right" });
    y += 8;
  };
  line("Total dos produtos", money(subtotal), true);
  line("Produtos no Pix (5% de desconto)", money(subtotal * 0.95));
  if (freight !== null) {
    line("Frete estimado (simulação)", money(freight));
    line("Total com frete estimado", money(subtotal + freight), true);
    line("No Pix, com frete estimado", money(subtotal * 0.95 + freight));
  } else line("Frete", "A confirmar");
  y += 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(105, 90, 65);
  doc.text(
    doc.splitTextToSize(
      "Resumo para conferência, sem confirmação de compra ou pagamento. Estoque, frete e prazo dependem da confirmação do vendedor. Fotos ilustrativas; confirme a peça e a cor escolhida com a equipe.",
      177,
    ),
    15,
    y + 4,
  );
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setDrawColor(185, 154, 96);
    doc.line(15, 280, 195, 280);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(105, 90, 65);
    doc.text(order.ref + " | Versátil Moda Masculina", 15, 286);
    doc.text(page + " / " + pages, 195, 286, { align: "right" });
  }
  return new File(
    [doc.output("arraybuffer")],
    "Pedido-Versatil-" + order.ref + ".pdf",
    { type: "application/pdf" },
  );
}
