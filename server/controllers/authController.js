const authService = require('../services/authService');
const catchAsync = require('../utils/catchAsync');

exports.register = catchAsync(async (req, res, next) => {
  const { user, token } = await authService.registerUser(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      token,
      user
    }
  });
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser(email, password);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user
    }
  });
});

exports.logout = catchAsync(async (req, res, next) => {
  // In a stateless JWT approach, logout is mostly handled on the frontend by removing the token.
  // We can just return a success response.
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

exports.getMe = catchAsync(async (req, res, next) => {
  // req.user is set by the auth middleware
  res.status(200).json({
    success: true,
    data: {
      user: req.user
    }
  });
});
