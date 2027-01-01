import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Android app download: right type, always a download, revalidate (new builds keep the name).
  async headers() {
    return [
      {
        source: "/downloads/:file*.apk",
        headers: [
          { key: "Content-Type", value: "application/vnd.android.package-archive" },
          { key: "Content-Disposition", value: 'attachment; filename="school-erp.apk"' },
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
    ];
  },
};

export default nextConfig;
