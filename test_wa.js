fetch('http://localhost:3000/api/whatsapp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    remoteJid: '204702536995069@lid',
    text: 'Berapa harga untuk pembuatan Mission Control?',
    pushName: 'Ditha Andiyana'
  })
}).then(res => console.log('Simulated Webhook Triggered'));
