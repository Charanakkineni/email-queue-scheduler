// src/api.js
export async function postJSON(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error("API Error");
    err.status = res.status;
    err.body = json;
    throw err;
  }

  return json;
}


export async function getJSON(url) {
  const res = await fetch(url);

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error("API Error");
    err.status = res.status;
    err.body = json;
    throw err;
  }

  return json;
}
