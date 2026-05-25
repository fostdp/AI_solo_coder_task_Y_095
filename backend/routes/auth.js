const express = require('express');
const { AppError } = require('../middleware/errors/errorHandler');

const router = express.Router();

module.exports = ({ authService }) => {
  router.post('/register', async (req, res, next) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        throw new AppError('请输入用户名和密码', 400);
      }

      const result = await authService.register(username, password);

      res.status(201).json({
        success: true,
        ...result
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        throw new AppError('请输入用户名和密码', 400);
      }

      const result = await authService.login(username, password);

      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/me', async (req, res, next) => {
    try {
      res.status(200).json({
        success: true,
        user: {
          id: req.user._id,
          username: req.user.username
        }
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
};
