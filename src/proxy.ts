import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Exact standard nginx 502 Bad Gateway response
const BAD_GATEWAY_HTML = `<html>
<head><title>502 Bad Gateway</title></head>
<body>
<center><h1>502 Bad Gateway</h1></center>
<hr><center>nginx/1.22.0</center>
</body>
</html>`;

export function proxy(request: NextRequest) {
  const envVal = (process.env.MAINTENANCE_MODE || process.env.SHOW_502 || "").trim().toLowerCase();
  const isMaintenance = envVal === "true" || envVal === "1";

  if (isMaintenance) {
    return new NextResponse(BAD_GATEWAY_HTML, {
      status: 502,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store, no-cache, must-revalidate",
      },
    });
  }

  return NextResponse.next();
}

// Support both proxy (Next.js 16) and middleware naming conventions
export const middleware = proxy;

export const config = {
  matcher: "/:path*",
};
