const appUrl = process.env.APP_URL?.replace(/\/$/, "");
const secret = process.env.CRON_SECRET;

if (!appUrl || !secret) {
  console.error("APP_URL and CRON_SECRET are required");
  process.exit(1);
}

const endpoint = new URL("/api/cron/ingest", appUrl);
if (process.env.INGEST_START_PAGE) endpoint.searchParams.set("page", process.env.INGEST_START_PAGE);
if (process.env.INGEST_PAGE_COUNT) endpoint.searchParams.set("pages", process.env.INGEST_PAGE_COUNT);

const response = await fetch(endpoint, {
  method: "GET",
  headers: { Authorization: `Bearer ${secret}`, Accept: "application/json" },
  signal: AbortSignal.timeout(280_000)
});

const body = await response.text();
console.log(`Ingest endpoint returned HTTP ${response.status}`);
try {
  const { received, inserted, catalogPublished, published, pendingImport, pendingRefresh, examinedPages, errors, errorDetails } = JSON.parse(body);
  if (response.ok) console.log(JSON.stringify({ received, inserted, catalogPublished, published, pendingImport, pendingRefresh, examinedPages, errors, firstError: errorDetails?.[0] }));
} catch {
  if (response.ok) console.error("Import response did not contain JSON");
}
if (!response.ok) console.error(body.slice(0, 600));

if (!response.ok) process.exit(1);
