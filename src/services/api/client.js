const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export async function apiRequest(path, method = "GET", body = null) {
  const options = {
    method,
    headers: { "Content-Type": "application/json" },
  };

  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, options);
  let payload;

  try {
    payload = await response.json();
  } catch {
    throw new Error("Server mengembalikan respons yang tidak valid.");
  }

  if (!response.ok) {
    throw new Error(payload.message || `Permintaan gagal (${response.status}).`);
  }

  return payload;
}
