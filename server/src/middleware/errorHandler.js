import { HttpError } from '../utils/http.js';

export const notFound = (req, res) => res.status(404).json({ success: false, message: 'Not found' });

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ success: false, message: err.message });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: Object.values(err.errors)[0]?.message || 'Invalid data' });
  }
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid value' });
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'That value already exists' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ success: false, message: 'Something went wrong' });
}
