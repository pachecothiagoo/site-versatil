let hostedOrder = null;
$("#buyerName").oninput = () => {
  drawCart();
  $("#pdfStatus").textContent = "";
};
function showOrderLink(url, local = false) {
  const status = $("#pdfStatus");
  status.replaceChildren();
  status.append(
    local ? "Link de demonstração local: " : "Resumo com fotos salvo. ",
  );
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = "Ver PDF do pedido";
  status.append(a);
  if (local)
    status.append(
      ". Para o vendedor abrir em outro aparelho, publique a loja e configure o endereço público.",
    );
}
$("#checkout").addEventListener(
  "click",
  async (e) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!cart.length || pdfBusy) return;
    if (
      !catalogAvailable ||
      cart.some(
        (item) => !byId(item.id)?.k.some((color) => C[color][1] === item.k),
      )
    ) {
      $("#pdfStatus").textContent = catalogAvailable
        ? "Uma cor saiu do catálogo. Escolha outra cor na sacola antes de enviar."
        : "Catálogo indisponível. Recarregue a página para consultar os preços atuais.";
      return;
    }
    const order = pdfSnapshot();
    const baseMessage = decodeURIComponent(
      $("#checkout").href.split("?text=")[1] || "",
    );
    const tab = window.open("about:blank", "_blank");
    if (tab) {
      tab.opener = null;
      tab.document.title = "Preparando pedido · Versátil";
      tab.document.body.textContent =
        "Preparando o resumo do pedido para abrir o WhatsApp…";
    }
    pdfBusy = true;
    const button = $("#checkout");
    button.dataset.phase = "prepare";
    let resultLabel = "Resumo pronto · Abrir novamente ↗";
    $("#checkout").setAttribute("aria-busy", "true");
    $("#checkout").textContent = "Preparando pedido…";
    $("#pdfStatus").textContent = "Gerando o resumo com fotos…";
    try {
      let attachmentText;
      if (location.protocol === "file:") {
        const file = await createOrderPdf(order),
          url = URL.createObjectURL(file),
          a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        attachmentText = "Vou anexar o resumo em PDF com as fotos das peças.";
        $("#pdfStatus").textContent =
          "No HTML aberto como arquivo, o PDF é baixado para anexar na conversa. A versão com link precisa ser aberta pelo servidor da loja.";
      } else {
        if (
          !hostedOrder ||
          hostedOrder.signature !== order.signature ||
          Date.parse(hostedOrder.expiresAt) <= Date.now()
        ) {
          const file = await createOrderPdf(order);
          $("#pdfStatus").textContent = "Salvando o PDF para gerar o link…";
          button.dataset.phase = "upload";
          button.textContent = "Salvando resumo…";
          const response = await fetch("/api/pedidos", {
            method: "POST",
            headers: { "Content-Type": "application/pdf" },
            body: file,
            signal: AbortSignal.timeout(25000),
          });
          const result = await response.json();
          if (!response.ok)
            throw new Error(
              result.error || "Não foi possível salvar o pedido.",
            );
          const link = new URL(result.url);
          if (!["http:", "https:"].includes(link.protocol))
            throw new Error("Link de pedido inválido.");
          hostedOrder = { ...result, signature: order.signature };
        }
        showOrderLink(hostedOrder.url, !hostedOrder.public);
        if (!hostedOrder.public) {
          if (tab && !tab.closed) tab.close();
          $("#next").textContent =
            "O PDF já pode ser conferido neste computador. O envio do link ao vendedor fica disponível após a publicação.";
          return;
        }
        const expiration = new Date(hostedOrder.expiresAt).toLocaleDateString(
          "pt-BR",
        );
        attachmentText =
          "Resumo do pedido com fotos: " +
          hostedOrder.url +
          "\nLink disponível até " +
          expiration +
          ".";
        $("#next").textContent =
          "O link já está na mensagem. No WhatsApp, toque em enviar para o vendedor receber o pedido com o resumo.";
      }
      const message =
        baseMessage +
        "\n\nReferência: " +
        order.ref +
        (order.name ? "\nCliente: " + order.name : "") +
        "\n" +
        attachmentText +
        "\nQuero confirmar disponibilidade, entrega e pagamento com a equipe.";
      const destination =
        talk("").split("?text=")[0] + "?text=" + encodeURIComponent(message);
      if (tab && !tab.closed) tab.location.replace(destination);
      else window.location.assign(destination);
    } catch (error) {
      resultLabel = "Tentar enviar novamente ↗";
      console.error(error);
      if (tab && !tab.closed) tab.close();
      $("#pdfStatus").textContent =
        "Não foi possível preparar o link. Confira a conexão e clique em enviar para tentar novamente.";
    } finally {
      pdfBusy = false;
      $("#checkout").setAttribute("aria-busy", "false");
      delete button.dataset.phase;
      button.textContent = resultLabel;
    }
  },
  true,
);
