import jwt from 'jsonwebtoken';

const secret = () => process.env.JWT_SECRET || 'development-only-secret-change-me';

export function createToken(username) {
  return jwt.sign({ sub: username, role: 'manager' }, secret(), { expiresIn: '8h' });
}

export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    req.user = jwt.verify(header.slice(7), secret());
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}
