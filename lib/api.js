const API_URL = process.env.NEXT_PUBLIC_API_URL;

// One place for every request: adds the token and turns error replies into Errors.
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || 'Something went wrong');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const money = (paisa) => `৳${(paisa / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
export const date = (value) => new Date(value).toLocaleDateString('en-GB', { dateStyle: 'medium' });
export const nice = (word) => word[0] + word.slice(1).toLowerCase(); // "PAID" -> "Paid"

// Sends the browser to the payment page, but only to SSLCommerz or back to our own site.
export function goToPayment(url) {
  const target = new URL(url, window.location.origin);
  const gateway = target.protocol === 'https:' && target.hostname === 'sandbox.sslcommerz.com';
  if (!gateway && target.origin !== window.location.origin) throw new Error('Unexpected payment address');
  window.location.assign(target.href);
}
