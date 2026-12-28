const express = require('express');
const adminAiRoutes = require('./routes/adminAiRoutes');
const patientSymptomIcuRoutes = require('./routes/patientSymptomIcuRoutes');

const app = express();
app.disable('x-powered-by');
app.use('/api/session', require('./session'));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));
app.use('/api', adminAiRoutes, patientSymptomIcuRoutes);
const dist = require('node:path').join(__dirname, '../frontend/dist');
app.use(express.static(dist));
app.get(/^(?!\/api(?:\/|$)).*/, (req, res, next) => {
  if (!req.accepts('html')) return next();
  res.sendFile('index.html', { root: dist }, error => { if (error) next(); });
});
app.use((_request, response) => response.status(404).json({ error: 'Endpoint not found' }));
app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Invalid JSON request' });
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request exceeds 32 KB' });
  }
  return response.status(500).json({ error: 'Request failed' });
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  const server = app.listen(port, '127.0.0.1', () => {
    console.log('Health Rular demo API listening on port ' + server.address().port);
  });
}

module.exports = app;
