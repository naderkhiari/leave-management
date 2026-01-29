const isEmployee = (req, res, next) => {
  if (!req.user || !req.user.role) {
    return res.status(401).json({ message: 'User role missing' });
  }
  if (req.user.role !== 'employee') {
    return res.status(403).json({ message: 'Only employees can perform this action' });
  }
  next();
};

export default isEmployee;
