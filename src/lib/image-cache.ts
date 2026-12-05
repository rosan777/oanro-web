// Cache rule for the photo routes (products, services, campaigns, case studies).
// The site links to each photo with ?v=<last change time>, so a changed photo always gets a new
// address and an address never shows a different photo. Those addresses are kept for a year in the
// browser (immutable: no re-check on reload) and a week on the CDN, which is emptied on every deploy.
// An address without ?v= keeps the old five-minute rule.
export function imageCacheControl(request: Request) {
  return new URL(request.url).searchParams.has("v")
    ? "public, max-age=31536000, s-maxage=604800, immutable"
    : "public, max-age=300";
}
