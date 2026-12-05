// middleware/canonicalRedirect.js
// One canonical URL per page:  https://www.collegeforms.in/<path>/   (www + trailing slash)
// Fixes Search Console: "Duplicate without user-selected canonical",
// "Google chose different canonical" and mixed www / non-www / slash URLs.

const FORCE_WWW = true; // collegeforms.in -> www.collegeforms.in (301)

// Paths that must NOT get a trailing-slash redirect
const SKIP_PREFIXES = ["/api", "/static", "/uploads", "/admin", "/partner", "/user", "/img", "/gifs", "/product"];

export const canonicalRedirectMiddleware = (req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();

  const [rawPath, query] = req.originalUrl.split("?");
  const qs = query ? "?" + query : "";
  const host = (req.headers.host || "").toLowerCase();

  // 1) apex -> www  (only the exact apex host, so localhost / temp domains are untouched)
  if (FORCE_WWW && host === "collegeforms.in") {
    return res.redirect(301, `https://www.collegeforms.in${req.originalUrl}`);
  }

  // 2) known wrong-case URLs
  const lower = rawPath.replace(/\/+$/, "").toLowerCase();
  if (lower === "/studyabroad" && rawPath !== "/studyabroad/") return res.redirect(301, "/studyabroad/" + qs);
  if (lower === "/competitiveexams" && rawPath !== "/competitiveexams/") return res.redirect(301, "/competitiveexams/" + qs);

  // 3) /blogs, /college/xyz, /offer ... -> always with trailing slash
  const isFile = /\.[a-z0-9]{2,5}$/i.test(rawPath);
  const skip = SKIP_PREFIXES.some((p) => rawPath === p || rawPath.startsWith(p + "/"));
  if (!isFile && !skip && rawPath !== "/" && !rawPath.endsWith("/")) {
    return res.redirect(301, rawPath + "/" + qs);
  }

  // 4) collapse double slashes  //college//x  ->  /college/x
  if (/\/{2,}/.test(rawPath)) {
    return res.redirect(301, rawPath.replace(/\/{2,}/g, "/") + qs);
  }

  next();
};