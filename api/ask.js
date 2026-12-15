'use strict';

const { askAI, MindDoKeyError } = require('../server/askAI');

module.exports = async function handler(request, response) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body || {};
    const answer = await askAI(body.question);
    response.status(200).json({ answer });
  } catch (error) {
    if (error instanceof MindDoKeyError) {
      response.status(502).json({ error: error.message });
      return;
    }
    response.status(502).json({ error: 'The AI could not answer right now. Please check your internet connection.' });
  }
};
