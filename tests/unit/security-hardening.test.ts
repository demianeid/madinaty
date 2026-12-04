import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import manifest from "@/app/manifest";

vi.mock("@/lib/reports/service", () => ({
  processExpiredAppealsCron: vi.fn().mockResolvedValue({ closedCount: 0, closedReportIds: [] }),
}));

describe("Security, Rate Limiting & SEO Verification", () => {
  beforeEach(() => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  });

  describe("Rate Limiter & Client IP Extraction", () => {
    it("allows requests up to limit and blocks subsequent requests until window resets", async () => {
      const key = `test-bucket-${Date.now()}-${Math.random()}`;
      const r1 = await checkRateLimit({ key, limit: 2, windowSeconds: 60 });
      const r2 = await checkRateLimit({ key, limit: 2, windowSeconds: 60 });
      const r3 = await checkRateLimit({ key, limit: 2, windowSeconds: 60 });

      expect(r1.allowed).toBe(true);
      expect(r1.remaining).toBe(1);
      expect(r2.allowed).toBe(true);
      expect(r2.remaining).toBe(0);
      expect(r3.allowed).toBe(false);
      expect(r3.remaining).toBe(0);
    });

    it("extracts first IP from x-forwarded-for cleanly", () => {
      const req = new NextRequest("https://madinaty.vercel.app/api/reports/public", {
        headers: {
          "x-forwarded-for": "203.0.113.10, 10.0.0.1",
        },
      });
      expect(getClientIp(req)).toBe("203.0.113.10");
    });
  });

  describe("Cron Endpoint Fail-Closed Authorization", () => {
    it("returns 503 when CRON_SECRET is missing or too short", async () => {
      const prev = process.env.CRON_SECRET;
      delete process.env.CRON_SECRET;

      const { GET } = await import("@/app/api/cron/process-appeals/route");
      const req = new NextRequest("https://madinaty.vercel.app/api/cron/process-appeals");
      const res = await GET(req);
      expect(res.status).toBe(503);

      if (prev) process.env.CRON_SECRET = prev;
    });

    it("rejects unauthorized Bearer token and ignores query param secret", async () => {
      const prev = process.env.CRON_SECRET;
      process.env.CRON_SECRET = "super-secure-cron-secret-token-1234";

      const { GET } = await import("@/app/api/cron/process-appeals/route");
      const badHeaderReq = new NextRequest(
        "https://madinaty.vercel.app/api/cron/process-appeals?key=super-secure-cron-secret-token-1234",
        {
          headers: { authorization: "Bearer wrong-token" },
        }
      );
      const resBad = await GET(badHeaderReq);
      expect(resBad.status).toBe(401);

      const goodReq = new NextRequest("https://madinaty.vercel.app/api/cron/process-appeals", {
        headers: { authorization: "Bearer super-secure-cron-secret-token-1234" },
      });
      const resGood = await GET(goodReq);
      expect(resGood.status).toBe(200);

      if (prev) process.env.CRON_SECRET = prev;
      else delete process.env.CRON_SECRET;
    });
  });

  describe("SEO Routes (robots, sitemap, manifest)", () => {
    it("robots.txt allows public pages and blocks private/api routes", () => {
      const config = robots();
      const rule = Array.isArray(config.rules) ? config.rules[0] : config.rules;
      expect(rule.allow).toEqual(expect.arrayContaining(["/", "/track", "/privacy", "/terms"]));
      expect(rule.disallow).toEqual(
        expect.arrayContaining(["/api/", "/dashboard", "/admin", "/settings", "/reports/"])
      );
      expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
    });

    it("sitemap.xml lists all public indexable URLs", () => {
      const entries = sitemap();
      const urls = entries.map((e) => e.url);
      expect(urls.some((u) => u.endsWith("/"))).toBe(true);
      expect(urls.some((u) => u.endsWith("/track"))).toBe(true);
      expect(urls.some((u) => u.endsWith("/privacy"))).toBe(true);
      expect(urls.some((u) => u.endsWith("/terms"))).toBe(true);
    });

    it("manifest defines RTL Arabic PWA metadata", () => {
      const m = manifest();
      expect(m.dir).toBe("rtl");
      expect(m.lang).toBe("ar");
      expect(m.start_url).toBe("/");
    });
  });
});
