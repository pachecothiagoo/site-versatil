let catalogAvailable = false;
function applyPublishedCatalog(docs) {
  catalogAvailable = true;
  for (const doc of docs) {
    const id = Number(doc.name.split("/").pop());
    const product = P.find((item) => item.id === id);
    if (!product) continue;
    const fields = doc.fields;
    product.p = Number(fields.centavos.integerValue) / 100;
    product.k = fields.cores.arrayValue.values.map((item) => item.stringValue);
    if (fields.temFoto?.booleanValue)
      photos[id] =
        "/api/catalogo/foto/" + id + "?v=" + encodeURIComponent(doc.updateTime);
  }
}
