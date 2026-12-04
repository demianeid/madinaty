import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مدينتي | المنصة الموحدة للبلاغات والخدمات البلدية",
    short_name: "مدينتي",
    description:
      "المنصة الرقمية الموحدة للإبلاغ عن مشاكل البنية التحتية والبيئة ومتابعتها مع الجهات المختصة في الإسكندرية.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B1E38",
    theme_color: "#0B1E38",
    lang: "ar",
    dir: "rtl",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/images/logo/madinaty-app-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
