/** Restores the demo through the nightly route, which also refreshes the pages Next.js has cached. */
export default async function teardown() {
  process.loadEnvFile(".env.local");
  const url = "http://localhost:3108/api/cron/reset-demo";
  if ((await fetch(url)).status !== 401) throw new Error("The reset must refuse calls without the secret");
  const response = await fetch(url, { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  if (!response.ok) throw new Error(`Demo reset failed: ${response.status}`);
}
