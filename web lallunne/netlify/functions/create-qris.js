const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { orderId, amount, productName, customerEmail } = JSON.parse(event.body);
  const merchantCode = process.env.DUITKU_MERCHANT_CODE;
  const apiKey = process.env.DUITKU_API_KEY;
  const isProd = process.env.DUITKU_ENV === 'production';

  const endpoint = isProd
    ? 'https://passport.duitku.com/webapi/api/merchant/v2/inquiry'
    : 'https://sandbox.duitku.com/webapi/api/merchant/v2/inquiry';

  const signature = crypto
    .createHash('md5')
    .update(`${merchantCode}${orderId}${amount}${apiKey}`)
    .digest('hex');

  const payload = {
    merchantCode,
    paymentAmount: amount,
    paymentMethod: 'SP', // QRIS di Duitku (sesuaikan kode kanal di dashboard)
    merchantOrderId: orderId,
    productDetails: productName,
    email: customerEmail || 'buyer@lunne.local',
    callbackUrl: `${process.env.SITE_URL}/.netlify/functions/duitku-callback`,
    returnUrl: `${process.env.SITE_URL}/?order=${orderId}`,
    signature,
    expiryPeriod: 30,
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
};