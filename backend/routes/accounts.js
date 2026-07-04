const express = require('express');
const router = express.Router();
const { getAccountsByService, getAccountById, createAccount, updateAccount, deleteAccount, getDecryptedField } = require('../controllers/accountController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

router.use(protect);

router.get('/service/:serviceId', getAccountsByService);
router.get('/:id', getAccountById);

// Credentials unmasking endpoint
router.get('/:id/field/:fieldKey', getDecryptedField);

// Admin-only CRUD for accounts
router.post('/', admin, createAccount);
router.put('/:id', admin, updateAccount);
router.delete('/:id', admin, deleteAccount);

module.exports = router;
