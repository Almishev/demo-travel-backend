export function normalizeSiteUrl(value) {
  let raw = String(value || "").trim();
  if (!raw) {
    throw new Error("Липсва адрес на сайта");
  }
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let url;
  try {
    url = new URL(raw);
  } catch (error) {
    throw new Error("Адресът не е валиден");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Адресът трябва да започва с http или https");
  }
  return `${url.protocol}//${url.host}`;
}

export async function assertWordPressPackages(siteUrl) {
  const probe = `${siteUrl}/wp-json/wp/v2/fit_package?per_page=1`;
  let response;
  try {
    response = await fetch(probe, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    throw new Error("Сайтът не отговори. Провери адреса.");
  }
  if (!response.ok) {
    throw new Error("Този сайт няма екскурзии на WordPress адреса fit_package");
  }
  const data = await response.json().catch(() => null);
  if (!Array.isArray(data)) {
    throw new Error("Този сайт няма екскурзии на WordPress адреса fit_package");
  }
}
