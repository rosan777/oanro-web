// Cache rule for the photo routes (products, services, campaigns, case studies).
// The site links to each photo with ?v=<last change time>, so a changed photo gets a new
// address. Those addresses can be kept longer: one day in the browser, a week on the CDN.
// An address without ?v= keeps the old five-minute rule.
export function imageCacheControl(request: Request) {
  return new URL(request.url).searchParams.has("v")
    ? "public, max-age=86400, s-maxage=604800"
    : "public, max-age=300";
}
