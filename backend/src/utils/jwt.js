const jwt = require('jsonwebtoken');
const env = require('../config/env');

const sign = (payload) => {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
};

const verify = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

module.exports = { sign, verify };
