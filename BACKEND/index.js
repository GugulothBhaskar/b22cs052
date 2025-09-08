const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());


const urlStore = {};


app.post('/shorturls', (req, res) => {
  try {
    const { url, validity = 30, shortcode } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    
    let finalCode = shortcode;
    if (!finalCode) {
      finalCode = crypto.randomBytes(3).toString('hex'); 
    }

    if (urlStore[finalCode]) {
      return res.status(400).json({ error: 'Shortcode already exists!' });
    }

    const expiresAt = Date.now() + validity * 60 * 1000;

    urlStore[finalCode] = {
      originalUrl: url,
      createdAt: new Date(),
      expiresAt,
    };

    return res.status(201).json({
      shortLink: `http://localhost:8080/${finalCode}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/:shortcode', (req, res) => {
  const { shortcode } = req.params;
  const record = urlStore[shortcode];

  if (!record) {
    return res.status(404).json({ error: 'Shortcode not found' });
  }

  if (Date.now() > record.expiresAt) {
    return res.status(410).json({ error: 'Link expired' });
  }

  return res.redirect(record.originalUrl);
});


app.listen(8080, () => {
  console.log('Server is running on port 8080');
});
