export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.name === 'ValidationError' || error.name === 'CastError'
    ? 400 : [400, 413].includes(error.status) ? error.status : 500;
  if (status === 500) console.error(error.name, 'Request failed');
  res.status(status).json({ error: status === 500 ? 'Request failed.' : 'Invalid request body.' });
}
