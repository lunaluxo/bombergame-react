export async function getCsrfToken() {
  try {
    const res = await fetch('/api/csrf-token', { credentials: 'same-origin' });
    if (!res.ok) throw new Error(`Failed to get CSRF token: ${res.status}`);
    const data = await res.json();
    return data.csrfToken;
  } catch (err) {
    console.error('CSRF token fetch error:', err);
    return null;
  }
}

export async function getLang() {
  try {
    const res = await fetch('/api/user/me', { credentials: 'same-origin' });
    const data = await res.json();
    const code = data?.user?.lang?.slice(0, 2);
    if (['en','ru','pl','de','es','fr','it','ja'].includes(code)) return code;
  } catch (e) {
    console.warn('Failed to fetch user language:', e);
  }
  const nav = (navigator.language || 'en').slice(0, 2);
  return ['en','ru','pl','de','es','fr','it','ja'].includes(nav) ? nav : 'en';
}

export async function getUser() {
  try {
    const res = await fetch('/api/user/me', { credentials: 'same-origin' });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.user;
  } catch (error) {
    console.error('Failed to fetch user data:', error);
    return null;
  }
}

export async function getSkin() {
  try {
    const res = await fetch('/api/user/me', { credentials: 'same-origin' });
    const data = await res.json();
    return data?.user?.skin ?? 'default';
  } catch {
    return 'default';
  }
}

export async function getSkins() {
  try { 
    const res = await fetch('/api/user/me', { credentials: 'same-origin' });
    const data = await res.json();
    return data?.user?.skins ?? ["default"];
  } catch {
    return ["default"];
  }
}