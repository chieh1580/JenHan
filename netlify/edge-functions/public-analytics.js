// The three public microsites are served via 200 rewrites in _redirects.
// Change only the head. Preserve the rest of each upstream page byte for byte.
const snippet = "<!-- 震瀚廣告｜公開網站 Google Tag Manager -->\n<script>\n(function(w,d){\n  var hosts=['jhen-han.com','www.jhen-han.com','homes.jhen-han.com','data.jhen-han.com','superdm2026.jhen-han.com','superdm2027.jhen-han.com','fh-arena-mrt2026.jhen-han.com','superdm2027.netlify.app','zhongli-sports-park.netlify.app','jhenhan-woju.netlify.app','jhen-han-homes.netlify.app'];\n  if(hosts.indexOf(location.hostname)===-1 || w.__jhGtmLoaded || navigator.globalPrivacyControl) return;\n  if(/(?:^|\\/)(?:admin|backend|account|dashboard|member|auth|login|reset|manage|internal|staff|ops|private|api|\\.netlify)(?:[./_-]|$)/i.test(location.pathname)) return;\n  if(/[?&#](?:access_token|id_token|refresh_token|email|phone|password|token|code|session|name|address|tel)=/i.test(location.href)) return;\n  w.__jhGtmLoaded=true;\n  var dl=w.dataLayer=w.dataLayer||[];\n  function gtag(){dl.push(arguments);}\n  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});\n  dl.push({'gtm.start':Date.now(),event:'gtm.js'});\n  var tag=d.createElement('script');\n  tag.async=true;\n  tag.src='https://www.googletagmanager.com/gtm.js?id=GTM-K7CXWX34';\n  d.head.appendChild(tag);\n})(window,document);\n</script>\n<!-- End Google Tag Manager -->";
export default async (request, context) => {
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const page = await context.next();
  if (page.status !== 200 || !page.body || !/^text\/html\b/i.test(page.headers.get('content-type') || '')) return page;
  const headers = new Headers(page.headers);
  for (const name of ['content-length', 'etag', 'content-md5', 'last-modified', 'accept-ranges']) headers.delete(name);
  const prefix = new Uint8Array(32768);
  let used = 0, done = false;
  const transform = new TransformStream({
    transform(bytes, out) {
      if (done) return out.enqueue(bytes);
      const n = Math.min(prefix.length - used, bytes.length);
      prefix.set(bytes.subarray(0, n), used);
      used += n;
      // Only look for the closing tag when the buffer contains a '>'.
      if (used < prefix.length && !bytes.includes(62)) return;
      const start = prefix.subarray(0, used);
      const end = new TextDecoder('latin1').decode(start).toLowerCase().indexOf('</head>');
      if (end < 0 && used < prefix.length) return;
      done = true;
      if (end >= 0 && !new TextDecoder().decode(start.subarray(0,end)).includes('GTM-K7CXWX34')) {
        out.enqueue(start.subarray(0, end));
        out.enqueue(new TextEncoder().encode(snippet));
        out.enqueue(start.subarray(end));
      } else out.enqueue(start);
      if (n < bytes.length) out.enqueue(bytes.subarray(n));
    },
    flush(out) { if (!done && used) out.enqueue(prefix.subarray(0, used)); }
  });
  return new Response(page.body.pipeThrough(transform), {status: page.status, headers});
};
export const config = {
  path: ['/data','/data/','/data/index.html','/superdm2026','/superdm2026/','/superdm2026/index.html','/superdm2027','/superdm2027/','/superdm2027/index.html'],
  onError: 'bypass'
};
