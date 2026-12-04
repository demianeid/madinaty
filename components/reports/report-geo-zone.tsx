"use client";

import type { AlexandriaSector } from "@prisma/client";
import {
  ALEXANDRIA_DISTRICTS,
  ALEXANDRIA_SECTORS,
  findNearestAlexandriaDistrict,
} from "@/lib/alexandria/sectors";

export interface GeoZoneSource {
  sector?: AlexandriaSector | null;
  serviceAreaId?: string | null;
  serviceArea?: {
    id?: string;
    nameAr: string;
    sector?: AlexandriaSector | null;
  } | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface ResolvedGeoZone {
  districtName: string | null;
  sectorLabel: string | null;
  sectorShort: string | null;
  fullLabel: string;
}

/**
 * Resolves the Alexandria district & macro sector for a report from its stored
 * relation/fields, falling back to nearest-district detection when coordinates exist.
 */
export function resolveReportGeoZone(source: GeoZoneSource): ResolvedGeoZone | null {
  const matchedDistrict = source.serviceAreaId
    ? ALEXANDRIA_DISTRICTS.find((d) => d.id === source.serviceAreaId)
    : undefined;

  const fallbackDistrict =
    !source.serviceArea?.nameAr &&
    !matchedDistrict &&
    typeof source.latitude === "number" &&
    typeof source.longitude === "number"
      ? findNearestAlexandriaDistrict(source.latitude, source.longitude)
      : undefined;

  const districtName =
    source.serviceArea?.nameAr || matchedDistrict?.nameAr || fallbackDistrict?.nameAr || null;

  const sectorKey =
    source.sector ||
    source.serviceArea?.sector ||
    matchedDistrict?.sector ||
    fallbackDistrict?.sector ||
    null;

  const sectorMeta = sectorKey ? ALEXANDRIA_SECTORS[sectorKey] : undefined;
  const sectorLabel = sectorMeta?.labelAr || null;
  const sectorShort = sectorMeta?.shortAr || null;

  const fullLabel = [districtName, sectorLabel].filter(Boolean).join(" • ");
  if (!fullLabel) return null;

  return {
    districtName,
    sectorLabel,
    sectorShort,
    fullLabel,
  };
}

interface ReportGeoZoneProps {
  report: GeoZoneSource;
  variant?: "card" | "compact" | "inline";
  addressText?: string | null;
  label?: string;
  className?: string;
}

/**
 * Displays the report's geographic zone ("النطاق الجغرافي") consistently across
 * citizen/staff/admin dashboards, mobile cards, drawers, and detail views.
 */
export function ReportGeoZone({
  report,
  variant = "card",
  addressText,
  label = "النطاق الجغرافي",
  className = "",
}: ReportGeoZoneProps) {
  const geo = resolveReportGeoZone(report);

  if (variant === "inline") {
    const zoneShort =
      geo && geo.districtName && geo.sectorShort
        ? `${geo.districtName} (${geo.sectorShort})`
        : geo?.fullLabel || null;

    if (!zoneShort && !addressText) return null;

    const fullTooltip = [
      geo ? `${label}: ${geo.fullLabel}` : null,
      addressText ? `العنوان: ${addressText}` : null,
    ]
      .filter(Boolean)
      .join(" — ");

    return (
      <div
        className={`flex items-center gap-1.5 text-[11px] text-slate-500 min-w-0 max-w-[300px] ${className}`}
        title={fullTooltip}
      >
        <svg className="w-3.5 h-3.5 text-[#0891B2] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <p className="truncate">
          {zoneShort && <span className="font-semibold text-slate-700">{zoneShort}</span>}
          {zoneShort && addressText && <span className="mx-1 text-slate-300">•</span>}
          {addressText && <span className="text-slate-500">{addressText}</span>}
        </p>
      </div>
    );
  }

  if (!geo) {
    return variant === "compact" ? <span className="text-slate-300 text-[11px]">—</span> : null;
  }

  if (variant === "compact") {
    const compactText =
      geo.districtName && geo.sectorShort
        ? `${geo.districtName} • قطاع ${geo.sectorShort}`
        : geo.fullLabel;

    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-md bg-cyan-50/80 border border-cyan-200/80 px-2 py-0.5 text-[10px] max-w-full ${className}`}
        title={`${label}: ${geo.fullLabel}`}
      >
        <svg className="w-3 h-3 text-[#0891B2] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span className="font-semibold text-slate-500 shrink-0">{label}:</span>
        <span className="font-bold text-[#142D4E] truncate">{compactText}</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl bg-cyan-50/70 border border-cyan-200/80 px-3.5 py-2.5 flex items-center gap-2.5 ${className}`}
    >
      <svg className="w-4 h-4 text-[#0891B2] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold text-slate-500">{label}</p>
        <p className="text-xs font-bold text-[#142D4E] truncate" title={geo.fullLabel}>
          {geo.fullLabel}
        </p>
      </div>
    </div>
  );
}
