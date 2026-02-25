/**
 * routes/index.js – Mounts all versioned route modules.
 */
const router = require('express').Router();
const authRoutes = require('./authRoutes');
const taskRoutes = require('./taskRoutes');

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);

module.exports = router;
