const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const params = new URLSearchParams(event.body);
  const merchantCode = params.get('merchantCode');
  const amount = params.get('amount');
  const merchantOrderId = params.get('merchantOrderId');
  const resultCode = params.get('resultCode');
  const signature = params.get('signature');
  const apiKey = process.env.DUITKU_API_KEY;

  const expectedSignature = crypto
    .createHash('md5')
    .update(`${merchantCode}${amount}${merchantOrderId}${apiKey}`)
    .digest('hex');

  if (signature !== expectedSignature) {
    return { statusCode: 400, body: 'Invalid signature' };
  }

  if (resultCode === '00') {
    // Pembayaran VALID & LUNAS.
    // TODO: Ambil 1 stok akun dari database (Supabase / Google Sheets),
    // lalu tandai order merchantOrderId = PAID.
    console.log('LUNAS:', merchantOrderId, amount);
  }

  return { statusCode: 200, body: 'OK' };
};