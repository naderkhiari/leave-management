const isManager = (req, res, next) => {
  if (!req.user || !req.user.role) {
    return res.status(401).json({ message: 'User role missing' });
  }
  if (req.user.role !== 'manager') {
    return res.status(403).json({ message: 'Access denied. Managers only.' });
  }
  next();
};

export default isManager;
