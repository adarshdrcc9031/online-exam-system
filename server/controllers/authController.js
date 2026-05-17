import User from '../models/User.js';
import Result from '../models/Result.js';
import { validationResult } from 'express-validator';
import sendEmail from '../utils/sendEmail.js';

// Register
export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg
      });
    }

    const { name, email, password, role } = req.body;

    let user = await User.findOne({ email });
    const verificationToken = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP

    if (user) {
      if (user.isVerified) {
        return res.status(400).json({
          success: false,
          message: 'User already exists'
        });
      } else {
        // Update unverified user with new details
        user.name = name;
        user.password = password;
        user.role = role || 'student';
        user.verificationToken = verificationToken;
        await user.save();
      }
    } else {
      // Create new user
      user = await User.create({
        name,
        email,
        password,
        role: role || 'student',
        verificationToken,
        isVerified: false
      });
    }

    // Send Email
    try {
      await sendEmail({
        email: user.email,
        subject: 'Email Verification - ExamPro',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 500px;">
            <h2 style="color: #6366f1;">Welcome to ExamPro!</h2>
            <p>Thank you for registering. Please use the following OTP to verify your email address:</p>
            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #1f2937;">
              ${verificationToken}
            </div>
            <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">This OTP will expire in 10 minutes. If you didn't request this, please ignore this email.</p>
          </div>
        `
      });
    } catch (err) {
      console.error('Email could not be sent', err);
      // We don't return error here to let user see the verification screen
    }

    console.log(`Verification OTP for ${email}: ${verificationToken}`);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email.',
      data: { email }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg
      });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(401).json({ 
        success: false, 
        message: 'Please verify your email before logging in' 
      });
    }

    // Generate Login OTP
    const verificationToken = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationToken = verificationToken;
    await user.save();

    // Send Email
    try {
      await sendEmail({
        email: user.email,
        subject: 'Login Verification - ExamPro',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 500px;">
            <h2 style="color: #6366f1;">Login Verification</h2>
            <p>Please use the following OTP to complete your login:</p>
            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #1f2937;">
              ${verificationToken}
            </div>
            <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">If you didn't attempt to login, please secure your account.</p>
          </div>
        `
      });
    } catch (err) {
      console.error('Email could not be sent', err);
    }

    console.log(`Login OTP for ${email}: ${verificationToken}`);

    res.json({
      success: true,
      message: 'OTP sent to your email',
      data: { email }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get Me
export const getMe = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ success: true, data: user });
};

// Get Students
export const getStudents = async (req, res) => {
  const students = await User.find({ role: 'student' }).sort('-createdAt');
  res.json({ success: true, data: students });
};

// Get Examiners
export const getExaminers = async (req, res) => {
  const examiners = await User.find({ role: 'examiner' }).sort('-createdAt');
  res.json({ success: true, data: examiners });
};

// Update User Status (Verify/Unverify)
export const updateUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isVerified = req.body.isVerified;
    await user.save();

    res.json({ success: true, message: 'Status updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete User
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Delete associated results if student
    if (user.role === 'student') {
      await Result.deleteMany({ userId: user._id });
    }

    await user.deleteOne();

    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Forgot Password - Send OTP
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide an email' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account found with this email' });
    }

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    user.verificationToken = resetToken;
    await user.save();

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset - ExamPro',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 500px;">
            <h2 style="color: #6366f1;">Password Reset</h2>
            <p>You requested a password reset. Use the following OTP to reset your password:</p>
            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #1f2937;">
              ${resetToken}
            </div>
            <p style="margin-top: 20px; font-size: 14px; color: #6b7280;">If you didn't request this, please ignore this email.</p>
          </div>
        `
      });
    } catch (err) {
      console.error('Reset email could not be sent', err);
    }

    console.log(`Password reset OTP for ${email}: ${resetToken}`);

    res.json({ success: true, message: 'Password reset OTP sent to your email', data: { email } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Reset Password - Verify OTP and set new password
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({ email, verificationToken: otp });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    user.password = newPassword;
    user.verificationToken = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Verify Email/OTP
export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email, verificationToken: otp });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Token helper
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};