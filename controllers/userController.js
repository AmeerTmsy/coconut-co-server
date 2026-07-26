const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');
const sendResponse = require('../utils/sendResponse');

// @desc    Get logged-in user's addresses
// @route   GET /api/users/addresses
const getAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  sendResponse(res, 200, true, { addresses: user.addresses });
});

// @desc    Add a new address
// @route   POST /api/users/addresses
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { fullName, phone, line1, line2, city, state, pincode, label, isDefault } = req.body;

  if (!fullName || !phone || !line1 || !city || !state || !pincode) {
    res.status(400);
    throw new Error('Please fill all required address fields');
  }

  // If this is set as default, unset any existing default
  if (isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a) => { a.isDefault = false; });
  }

  user.addresses.push({
    fullName, phone, line1, line2, city, state, pincode,
    label: label || 'Home',
    isDefault: isDefault || user.addresses.length === 0, // first address is default automatically
  });

  await user.save();
  sendResponse(res, 201, true, { addresses: user.addresses }, 'Address added');
});

// @desc    Update an address
// @route   PUT /api/users/addresses/:addressId
const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    res.status(404);
    throw new Error('Address not found');
  }

  const { fullName, phone, line1, line2, city, state, pincode, label, isDefault } = req.body;

  if (fullName) address.fullName = fullName;
  if (phone) address.phone = phone;
  if (line1) address.line1 = line1;
  address.line2 = line2 ?? address.line2;
  if (city) address.city = city;
  if (state) address.state = state;
  if (pincode) address.pincode = pincode;
  if (label) address.label = label;

  if (isDefault) {
    user.addresses.forEach((a) => { a.isDefault = false; });
    address.isDefault = true;
  }

  await user.save();
  sendResponse(res, 200, true, { addresses: user.addresses }, 'Address updated');
});

// @desc    Delete an address
// @route   DELETE /api/users/addresses/:addressId
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    res.status(404);
    throw new Error('Address not found');
  }

  const wasDefault = address.isDefault;
  address.deleteOne();

  // If we deleted the default address, make the first remaining one the new default
  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  sendResponse(res, 200, true, { addresses: user.addresses }, 'Address removed');
});

module.exports = { getAddresses, addAddress, updateAddress, deleteAddress };