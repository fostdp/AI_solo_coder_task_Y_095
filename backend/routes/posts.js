const express = require('express');
const { AppError } = require('../middleware/errors/errorHandler');

const router = express.Router();

module.exports = ({ postService }) => {
  router.get('/emotions', (req, res) => {
    res.status(200).json({
      success: true,
      emotions: postService.getValidEmotions()
    });
  });

  router.post('/:groupId', async (req, res, next) => {
    try {
      const { content, emotion } = req.body;
      const { groupId } = req.params;

      if (!content || !emotion) {
        throw new AppError('请输入内容并选择情绪标签', 400);
      }

      const post = await postService.createPost(req.user._id, groupId, content, emotion);

      res.status(201).json({
        success: true,
        post
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:groupId', async (req, res, next) => {
    try {
      const { groupId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const result = await postService.getGroupPosts(groupId, req.user._id, page, limit);

      res.status(200).json({
        success: true,
        ...result
      });
    } catch (error) {
      next(error);
    }
  });

  router.get('/:groupId/statistics', async (req, res, next) => {
    try {
      const { groupId } = req.params;

      const statistics = await postService.getEmotionStatistics(groupId, req.user._id);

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
