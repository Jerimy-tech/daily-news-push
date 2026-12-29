const webpush = require('web-push');
const { getStore } = require('@netlify/blobs');

webpush.setVapidDetails(
  'mailto:admin@example.com',
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const payload = JSON.parse(event.body);
    const store = getStore('push-subscriptions');
    const { blobs } = await store.list();
    const results = [];

    for (const blob of blobs) {
      const sub = JSON.parse(await store.get(blob.key));
      try {
        await webpush.sendNotification(sub, JSON.stringify(payload));
        results.push({ success: true });
      } catch (err) {
        results.push({ success: false, error: err.message });
        if (err.statusCode === 410 || err.statusCode === 404) {
          await store.delete(blob.key);
        }
      }
    }

    return { statusCode: 200, body: JSON.stringify({ sent: results.length, results }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};