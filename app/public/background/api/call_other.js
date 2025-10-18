import { getCsrfToken } from "./call_get.js";

export async function updatePluto(delta) {
  const d = Number(delta);
  if (Number.isNaN(d)) {
    throw new TypeError(`updatePluto: invalid delta value "${delta}"`);
  }

  const csrf = await getCsrfToken();

  const res = await fetch("/api/user/updatePluto", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "CSRF-Token": csrf,
    },
    body: JSON.stringify({ summ: d }),
  });

  if (!res.ok) {
    throw new Error(`updatePluto failed: ${res.status} ${res.statusText}`);
  }
}
