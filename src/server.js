require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { webhookHandler } = require('./webhook');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to capture raw body for signature verification
app.use(bodyParser.json({
  verify: (req, res, buf) => {
    req.rawBody = buf.toString();
  }
}));

// Webhook endpoint
app.post('/webhook', webhookHandler);

// Health check
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// App server
app.listen(PORT, () => {
  console.log(`AI PR Reviewer listening on port ${PORT}`);
});
