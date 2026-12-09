/**
 * Admin page behaviour: any <form data-api="/api/..." data-method="POST"> and any
 * <button data-api data-method data-body='{"..."}'> sends JSON with the CSRF header, then reloads.
 */
async function send(url: string, method: string, body: unknown): Promise<void> {
  const res = await fetch(url, {
    method,
    headers: { "content-type": "application/json", "x-ahc-admin": "1" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 401) {
    location.href = "/admin/login";
    return;
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    alertBox(data.error?.message ?? `Error ${res.status}`);
    return;
  }
  const next = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>("[data-next]")?.dataset.next;
  if (next) location.href = next;
  else location.reload();
}

function alertBox(msg: string) {
  const box = document.getElementById("admin-msg");
  if (box) {
    box.textContent = msg;
    box.hidden = false;
  }
}

document.addEventListener("submit", (e) => {
  const form = e.target as HTMLFormElement;
  if (!form.dataset.api) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  void send(form.dataset.api, form.dataset.method ?? "POST", data);
});

document.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-api]");
  if (!btn) return;
  if (btn.dataset.confirm && !window.confirm(btn.dataset.confirm)) return;
  void send(btn.dataset.api!, btn.dataset.method ?? "POST", btn.dataset.body ? JSON.parse(btn.dataset.body) : undefined);
});
