const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'school-data.json');

app.use(express.json());
app.use(express.static(__dirname));

app.get('/api/data', (req, res) => {
  fs.readFile(DATA_FILE, 'utf8', (err, raw) => {
    if (err) return res.status(500).json({ error: 'Unable to read school-data.json' });
    res.json(JSON.parse(raw));
  });
});

app.post('/api/submissions', (req, res) => {
  const { category, robloxUsername, discordUsername, subject, message } = req.body;
  if (!robloxUsername || !message) {
    return res.status(400).json({ error: 'Roblox username and details are required.' });
  }

  fs.readFile(DATA_FILE, 'utf8', (err, raw) => {
    if (err) return res.status(500).json({ error: 'Failed to load data' });
    const data = JSON.parse(raw);
    data.submissions.push({
      id: Date.now(),
      category,
      robloxUsername,
      discordUsername,
      subject,
      message,
      submittedAt: new Date().toISOString()
    });

    fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), (wErr) => {
      if (wErr) return res.status(500).json({ error: 'Failed to save submission' });
      res.json({ ok: true, message: `Submitted (${category}). Thank you!` });
    });
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Bluebird Primary School server running at http://localhost:${PORT}`);
});
