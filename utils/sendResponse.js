const sendResponse = (res, statusCode, success, data = null, message = '') => {
  res.status(statusCode).json({ success, data, message });
};

module.exports = sendResponse;