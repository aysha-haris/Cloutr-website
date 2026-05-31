const STORAGE_KEY = "cloutr-affiliate-links";

export type AffiliateLinks = Record<string, string>;

export function getAffiliateLinks(): AffiliateLinks {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setAffiliateLink(productId: number, url: string) {
  const links = getAffiliateLinks();
  if (url.trim()) {
    links[`product-${productId}`] = url.trim();
  } else {
    delete links[`product-${productId}`];
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

export function getAffiliateLink(productId: number): string {
  const links = getAffiliateLinks();
  return links[`product-${productId}`] || "";
}

export function clearAffiliateLink(productId: number) {
  const links = getAffiliateLinks();
  delete links[`product-${productId}`];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

const ADMIN_KEY = "cloutr-admin-auth";

export function isAdminAuthed(): boolean {
  return localStorage.getItem(ADMIN_KEY) === "true";
}

export function setAdminAuthed(v: boolean) {
  if (v) {
    localStorage.setItem(ADMIN_KEY, "true");
  } else {
    localStorage.removeItem(ADMIN_KEY);
  }
}
