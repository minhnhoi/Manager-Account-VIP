const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser, updateProfile, changePassword } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// All routes here need authentication
router.use(protect);

router.put('/profile', updateProfile);
router.put('/change-password', changePassword);

// Admin-only routes
router.get('/', admin, getAllUsers);
router.get('/:id', admin, getUserById);
router.put('/:id', admin, updateUser);
router.delete('/:id', admin, deleteUser);

module.exports = router;
