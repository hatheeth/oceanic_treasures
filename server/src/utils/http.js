export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Accept only strings (blocks Mongo operator objects like { "$gt": "" })
export const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;
export const round2 = (n) => Math.round(n * 100) / 100;
