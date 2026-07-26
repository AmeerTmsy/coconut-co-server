const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAddresses, addAddress, updateAddress, deleteAddress,
} = require('../controllers/userController');

router.use(protect); // every route below requires login

router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.put('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', deleteAddress);

module.exports = router;