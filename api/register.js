const { RouterOSClient } = require('routeros-client');

function genPassword(len = 6) {
  const chars = '0123456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { fullname, phone } = req.body || {};

  if (!fullname || !phone) {
    return res.status(400).json({ error: 'Nama dan No HP wajib diisi' });
  }

  const cleanPhone = String(phone).replace(/[^0-9]/g, '');
  if (cleanPhone.length < 8) {
    return res.status(400).json({ error: 'No HP tidak valid' });
  }

  const username = cleanPhone;
  const password = genPassword(6);

  const api = new RouterOSClient({
    host: process.env.MIKROTIK_HOST,
    user: process.env.MIKROTIK_USER,
    password: process.env.MIKROTIK_PASS,
    port: Number(process.env.MIKROTIK_PORT || 8728),
    timeout: 8,
  });

  let client;
  try {
    client = await api.connect();

    const existing = await client.menu('/ip/hotspot/user').where('name', username).get();
    if (existing.length > 0) {
      api.close();
      return res.status(409).json({ error: 'Nomor HP ini sudah terdaftar. Silakan hubungi admin jika lupa password.' });
    }

    await client.menu('/ip/hotspot/user').add({
      name: username,
      password: password,
      profile: process.env.MIKROTIK_PROFILE || 'default',
      comment: `${fullname} | daftar ${new Date().toISOString().slice(0, 10)}`,
    });

    api.close();
    return res.status(200).json({ username, password });
  } catch (err) {
    if (client) {
      try { api.close(); } catch (_) {}
    }
    return res.status(500).json({ error: 'Gagal terhubung ke router. Coba lagi nanti.', detail: err.message });
  }
};
