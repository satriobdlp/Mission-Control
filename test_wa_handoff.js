const trigger = async (text, name) => {
  await fetch('http://localhost:3000/api/whatsapp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ remoteJid: '204702536995069@lid', text, pushName: name })
  });
};
trigger('I want to talk to human about mission control', 'Irene Cantii');
