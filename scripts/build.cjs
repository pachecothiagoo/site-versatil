const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../public");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const types = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  woff2: "font/woff2",
};
function inline(text) {
  return text.replace(/\.\.?\/(assets\/[\w./-]+)/g, (_, f) => {
    const type = types[path.extname(f).slice(1)];
    if (!type) throw Error("Formato não suportado " + f);
    return (
      "data:" +
      type +
      ";base64," +
      fs.readFileSync(path.join(root, f)).toString("base64")
    );
  });
}
const html = inline(read("index.html"))
  .replace("<!-- Font licenses in assets/fonts/LICENSE.txt -->", () =>
    read("assets/fonts/LICENSE.txt"),
  )
  .replace(
    /<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g,
    (_, f) => "<style>" + inline(read(f)) + "</style>",
  )
  .replace(
    /<script src="([^"]+)"><\/script>/g,
    (_, f) =>
      "<script>" +
      (f.includes("vendor/") ? read(f) : inline(read(f))).replaceAll(
        "</script",
        "<\\/script",
      ) +
      "\n</script>",
  );
if (html.includes("<script src=") || html.includes('rel="stylesheet"'))
  throw Error("Dependências externas pendentes");
fs.writeFileSync(path.join(root, "../Versatil.html"), html);
