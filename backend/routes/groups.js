const express = require('express');
const { AppError } = require('../middleware/errors/errorHandler');

const router = express.Router();

module.exports = ({ groupService, postService }) => {
  router.post('/', async (req, res, next) => {
    try {
      const { name, description } = req.body;

      if (!name) {
        throw new AppError('请输入小组名称', 400);
      }

      const group = await groupService.createGroup(req.user._id, name, description);

      res.status(201).json({
        success: true,
        group
      });
    } catch (error) {
      next(error);
    }
  });

  router.post('/join', async (req, res, next) => {
    try {
      const { inviteCode } = req.body;

      if (!inviteCode) {
        throw new AppError('请输入邀请码', 400);
      }

      const group = await groupService.joinGroup(req.user._id, inviteCode);

      res.status(200).json({
        success: true,
        message: '成功加入小组',
        group
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/my', async (req, res, next) => {
    try {
      const groups = await groupService.getUserGroups(req.user._id);

      res.status(200).json({
        success: true,
        groups
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const group = await groupService.getGroupById(req.params.id, req.user._id);

      res.status(200).json({
        success: true,
        group
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id/emotion-stats', async (req, res, next) => {
    try {
      const statistics = await postService.getEmotionStatistics(req.params.id, req.user._id);

      res.status(200).json({
        success: true,
        statistics
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
};
