export default async function handler(req, res) {
  // Chỉ cho phép POST request
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // CORS headers để cho phép frontend gọi từ mọi nguồn
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  try {
    const { CHAT_ID, type, data, BOT_TOKEN } = req.body;

    // Kiểm tra bot token và chat ID
    if (!BOT_TOKEN || !CHAT_ID) {
      return res.status(400).json({ error: 'BOT_TOKEN and CHAT_ID are required' });
    }

    // Gửi tin nhắn text
    if (type === 'Text') {
      const telegramUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
      
      const response = await fetch(telegramUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text: data,
          parse_mode: 'Markdown'
        })
      });

      const result = await response.json();
      
      if (!result.ok) {
        return res.status(400).json({ error: 'Telegram API error', details: result });
      }

      return res.status(200).json({ success: true, result });
    }

    // Gửi video dạng base64
    if (type === 'Video') {
      // Chuyển base64 thành buffer
      const videoBuffer = Buffer.from(data, 'base64');
      
      // Sử dụng form-data package
      const FormData = require('form-data');
      const formData = new FormData();
      
      formData.append('chat_id', CHAT_ID);
      formData.append('video', videoBuffer, {
        filename: 'verification.webm',
        contentType: 'video/webm'
      });
      formData.append('caption', '📹 Identity Verification Video');

      const telegramUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendVideo`;
      
      const response = await fetch(telegramUrl, {
        method: 'POST',
        headers: formData.getHeaders(),
        body: formData
      });

      const result = await response.json();
      
      if (!result.ok) {
        return res.status(400).json({ error: 'Telegram API error', details: result });
      }

      return res.status(200).json({ success: true, result });
    }

    return res.status(400).json({ error: 'Invalid type. Use "Text" or "Video"' });

  } catch (error) {
    console.error('Error in telegram API:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}

