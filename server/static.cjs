const fs = require("node:fs/promises");
const path = require("node:path");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};
module.exports = async function servePublic(req, res, pathname) {
  const file = ["/", "/Versatil.html"].includes(pathname)
    ? "/index.html"
    : pathname;
  if (
    file != "/admin.html" && file != "/index.html" &&
    !/^\/(assets\/(images|fonts|videos)|css|js|vendor)\/[\w.-]+$/.test(file)
  )
    return false;
  const type = types[path.extname(file)];
  if (!type) return false;
  const data = await fs
    .readFile(path.join(__dirname, "../public", file))
    .catch(() => null);
  if (!data) return false;
  let status = 200,
    body = data;
  const headers = {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-cache",
  };
  if (type === "video/mp4") {
    headers["Accept-Ranges"] = "bytes";
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    if (range) {
      const start = Number(range[1]),
        end = Math.min(
          data.length - 1,
          range[2] ? Number(range[2]) : data.length - 1,
        );
      if (start > end) {
        res.writeHead(416, { "Content-Range": "bytes */" + data.length });
        res.end();
        return true;
      }
      status = 206;
      headers["Content-Range"] =
        "bytes " + start + "-" + end + "/" + data.length;
      body = data.subarray(start, end + 1);
    }
  }
  res.writeHead(status, { ...headers, "Content-Length": body.length });
  res.end(req.method === "HEAD" ? null : body);
  return true;
};
