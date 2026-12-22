import jwt from 'jsonwebtoken'

export function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token || !process.env.JWT_SECRET) return res.status(401).json({ error: 'Authentication required' })
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'royal-jewelry' })
    next()
  } catch {
    res.status(401).json({ error: 'Session expired or invalid' })
  }
}

export function optionalAuthenticate(req, _res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (token && process.env.JWT_SECRET) {
    try { req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'royal-jewelry' }) } catch { /* Guest checkout can continue with an expired session. */ }
  }
  next()
}

export function requireAdmin(prisma) {
  return async (req, res, next) => {
    if (req.user?.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' })
    try {
      const admin = await prisma.adminUser.findUnique({ where: { id: req.user.sub } })
      if (!admin) return res.status(403).json({ error: 'Admin access required' })
      next()
    } catch (error) { next(error) }
  }
}

export function signSession(user, role = 'CUSTOMER') {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured')
  return jwt.sign({ sub: user.id, role }, process.env.JWT_SECRET, { expiresIn: '8h', issuer: 'royal-jewelry' })
}
