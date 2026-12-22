// Liveness endpoint for IIS/systemd health checks and the deployment script.
export function GET() {
  return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
