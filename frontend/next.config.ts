import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // lets phones on the same Wi-Fi use the development server (ignored by `npm run build` / `npm start`)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // The browser calls /api on this site; Next forwards it to the Express backend (see ../Backend).
  // The site's main address is the client page with the registration links.
  redirects: async () => [{ source: "/", destination: "/client", permanent: false }],
  rewrites: async () => ({
    // The client page and each category page are static pages built by scripts/build-home.py;
    // registration itself is at /register/<category>/form.
    beforeFiles: [
      { source: "/client", destination: "/client.html" },
      ...["guests", "nominees", "media"].map((id) => ({ source: `/register/${id}`, destination: `/register-${id}.html` })),
    ],
    afterFiles: [
      { source: "/api/:path*", destination: `${process.env.API_ORIGIN ?? "http://127.0.0.1:4000"}/api/:path*` },
    ],
    fallback: [],
  }),
};

export default nextConfig;
