// Keep relative scripts, images and service workers under the project path.
export default (request) => {
  const url = new URL(request.url);
  if (url.pathname.endsWith("/")) return;
  url.pathname += "/";
  return Response.redirect(url, 301);
};

export const config = { path: ["/superdm2026", "/superdm2027", "/data", "/arena"] };
