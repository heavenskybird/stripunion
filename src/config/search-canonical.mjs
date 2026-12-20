// Hostinger serves every Astro page as <path>/index.html and 301-redirects the
// bare path to the slash form; Google's URL Inspection (2026-12-20) chose the
// slash URL as canonical for every inspected page while our tag declared the
// bare path. Declare the URL the host actually serves so canonical, structured
// data and sitemap agree. Routing and security are unchanged.
export function searchCanonical(path){
  const text=String(path);
  if(/^[a-z][a-z0-9+.-]*:/i.test(text)||/[?#]/.test(text))return path;
  const bare=text.replace(/\/$/,'');
  if(bare===''||bare.includes('//')||/\.[a-z0-9]{1,6}$/i.test(bare.split('/').pop()))return path;
  return /^\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(bare)?bare+'/':path;
}
