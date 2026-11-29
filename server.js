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
    if (err) return res.status(500).json({ error: 'Failed to read school-data.json' });
    res.json(JSON.parse(raw));
  });
});

app.post('/api/submit', (req, res) => {
  const { type, robloxUser, discordUser, roleOrReason, details } = req.body;
  if (!robloxUser) return res.status(400).json({ error: 'Roblox username is required.' });

  fs.readFile(DATA_FILE, 'utf8', (err, raw) => {
    if (err) return res.status(500).json({ error: 'Read error' });
    const data = JSON.parse(raw);
    data.submissions.push({
      id: Date.now(),
      type,
      robloxUser,
      discordUser,
      roleOrReason,
      details,
      createdAt: new Date().toISOString()
    });

    fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), (wErr) => {
      if (wErr) return res.status(500).json({ error: 'Write error' });
      res.json({ success: true, message: `Your ${type} has been submitted to Bluebird Primary School!` });
    });
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Bluebird Primary School running at http://localhost:${PORT}`);
});
