drawFilters();
drawGrid();
drawCart();
if (!catalogAvailable) {
  for (const section of ["#colecao", "#look", "#novidades"]) {
    const message = document.createElement("p");
    message.textContent = "Catálogo indisponível no momento. ";
    const retry = document.createElement("button");
    retry.textContent = "Tentar novamente";
    retry.onclick = () => location.reload();
    message.append(retry);
    $(section).replaceChildren(message);
  }
}
