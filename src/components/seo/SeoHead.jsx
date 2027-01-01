import React from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { usePublicSeo } from "../../hooks/useSeoSettings";

const BRAND = import.meta.env.VITE_SEO_SITE_NAME || "Kroykori";
const HOME_TITLE = BRAND + " | Online Shopping in Bangladesh";
const HOME_DESC =
  "Shop online in Bangladesh at " +
  BRAND +
  ". Discover gadgets, accessories and everyday essentials, with convenient online ordering.";
const staticPaths = new Set([
  "/",
  "/all-product",
  "/categories",
  "/about",
  "/contact",
]);
const isManaged = (p) =>
  staticPaths.has(p) ||
  /^\/product-details\/[^/]+$/.test(p) ||
  /^\/category\/[^/]+(?:\/[^/]+)?$/.test(p) ||
  /^\/shop\/[^/]+$/.test(p);
const privatePage = (p) =>
  /^\/(?:dashboard|admin(?:-login)?|login|otp-verify|forgot-password|cart(?:-checkout)?|buy-checkout|order-success|guest-order|search)(?:\/|$)/.test(
    p,
  );
const safeJson = (data) =>
  JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

export default function SeoHead() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const managed = isManaged(path);
  const query = usePublicSeo(path, managed);
  // Unmanaged public routes (such as landing pages) keep their existing page SEO.
  // Auth, account and checkout routes always carry noindex.
  if (privatePage(path))
    return (
      <Helmet>
        <title>{BRAND}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
    );
  if (!managed) return null;
  // Keep initial server-rendered head intact while the API is loading.
  if (query.isPending && !query.data) return null;
  const m = query.data;
  if (!m)
    return path === "/" ? (
      <Helmet>
        <title>{HOME_TITLE}</title>
        <meta name="description" content={HOME_DESC} />
      </Helmet>
    ) : null;
  return (
    <Helmet defer={false}>
      <title>{m.metaTitle}</title>
      {m.metaDescription && (
        <meta name="description" content={m.metaDescription} />
      )}
      {m.keywords && <meta name="keywords" content={m.keywords} />}
      <meta name="robots" content={m.robots} />
      {m.canonicalUrl && <link rel="canonical" href={m.canonicalUrl} />}
      <meta property="og:site_name" content={m.siteName} />
      <meta property="og:type" content={m.ogType} />
      <meta property="og:title" content={m.ogTitle} />
      {m.ogDescription && (
        <meta property="og:description" content={m.ogDescription} />
      )}
      {m.canonicalUrl && <meta property="og:url" content={m.canonicalUrl} />}
      {m.ogImage && <meta property="og:image" content={m.ogImage} />}
      <meta
        name="twitter:card"
        content={m.ogImage ? "summary_large_image" : "summary"}
      />
      <meta name="twitter:title" content={m.ogTitle} />
      {m.ogDescription && (
        <meta name="twitter:description" content={m.ogDescription} />
      )}
      {m.ogImage && <meta name="twitter:image" content={m.ogImage} />}
      {m.jsonLd && (
        <script type="application/ld+json">{safeJson(m.jsonLd)}</script>
      )}
    </Helmet>
  );
}
