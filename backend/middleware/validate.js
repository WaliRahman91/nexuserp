function validate(schema) {
  return (req, res, next) => {
    const errors = [];
    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];
      if (rules.required && !value) errors.push(`${field} is required`);
      if (rules.type === 'number' && value && isNaN(Number(value))) errors.push(`${field} must be a number`);
      if (rules.email && value && !value.includes('@')) errors.push(`${field} must be valid email`);
    }
    if (errors.length) return res.status(400).json({ errors });
    next();
  };
}

module.exports = { validate };