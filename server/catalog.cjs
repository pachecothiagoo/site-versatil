const endpoint =
  "https://firestore.googleapis.com/v1/projects/versatil-loja-pacheco/databases/(default)/documents/catalogo?pageSize=100&mask.fieldPaths=centavos&mask.fieldPaths=cores&mask.fieldPaths=temFoto";
module.exports = async function publishedCatalog(res) {
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  try {
    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok) throw Error("Catálogo indisponível");
    const { documents = [] } = await response.json();
    res.end("applyPublishedCatalog(" + JSON.stringify(documents) + ");");
  } catch {
    res.end("catalogAvailable = false;");
  }
};
module.exports.photo = async function (res, id) {
  const url = endpoint.split("?")[0] + "/" + id + "?mask.fieldPaths=foto";
  const response = await fetch(url, { signal: AbortSignal.timeout(6500) });
  if (!response.ok) {
    res.writeHead(response.status);
    res.end();
    return;
  }
  const doc = await response.json();
  const image = doc.fields?.foto?.stringValue;
  if (!image) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, {
    "Content-Type": "image/jpeg",
    "Cache-Control": "private, max-age=300",
  });
  res.end(Buffer.from(image.slice("data:image/jpeg;base64,".length), "base64"));
};
