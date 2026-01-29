import 'dotenv/config';
import express from 'express';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Notification from '../models/Notification.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sendVerificationEmail from '../utils/sendEmail.js';
import validateEmail from '../utils/validateEmail.js';
import auth from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined in environment variables');
}

router.get('/me', auth, (req, res) => {
  res.json({
    id: req.user.id,
    role: req.user.role,
  });
});

// user registration
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validation: Check required fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    // validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    //strong password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long and include uppercase, lowercase, number, and special character' });
    }
    
    // check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    
    // check if database is empty - first user becomes manager, rest become employee
    const userCount = await User.countDocuments();
    const userRole = userCount === 0 ? 'manager' : 'employee';
    
    // For employees: Validate that employee exists
    if (userRole === 'employee') {
      const employee = await Employee.findOne({ email: email.toLowerCase() });
      if (!employee) {
        return res.status(404).json({ 
          message: 'Employee not found',
          hint: 'Please ensure you are registering with the email associated with your employee profile.'
        });
      }
      
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);

    const verificationCode = Math.floor(100000 + Math.random() * 900000);
    const verificationCodeExpires = new Date(Date.now() + 10 * 60 * 1000); // OTP valid for 10 minutes

    const user = new User({
      email: email.toLowerCase(),
      password: hashedPassword,
      verificationCode,
      verificationCodeExpires,
      role: userRole,
    });

    await user.save();
    await sendVerificationEmail(email, verificationCode);

    res.status(201).json({ 
      message: 'Registration successful! Please verify your email to complete the process.',
      hint: `A verification code has been sent to ${email}. You have 10 minutes to verify.`
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// verify email
router.post('/verify-email', async (req, res) => {
  try {
    const { email, code } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.isVerified)
      return res.status(400).json({ message: 'Email already verified' });

    if (new Date() > user.verificationCodeExpires)
      return res.status(400).json({ message: 'Verification code has expired' });

    if (user.verificationCode !== parseInt(code))
      return res.status(400).json({ message: 'Invalid verification code' });

    // activate user
    user.isVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpires = null;
    await user.save();

    //link employee ONLY if role = employee
    if (user.role === 'employee') {
      const employee = await Employee.findOne({ email: user.email });

      if (!employee) {
        return res.status(400).json({
          message: 'No employee record found for this email'
        });
      }

      if (employee.user) {
        return res.status(400).json({
          message: 'This employee is already linked to a user account'
        });
      }

      employee.user = user._id;
      await employee.save();
    }

    res.json({ message: 'Email verified successfully' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// user login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid password' });

    // check if email is verified
    if (!user.isVerified) {
      return res.status(401).json({ message: 'Email not verified' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    // Set token in HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // use secure cookies in production
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 60 * 60 * 1000 // 1 hour
    });

    // compter les notifications non lues
    const unreadCount = await Notification.countDocuments({
      receivers: user._id,
      $expr: {
        $eq: [
          { $arrayElemAt: ["$isRead", { $indexOfArray: ["$receivers", user._id] }] },
          false
        ]
      }
    });

    res.json({ token, unreadCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/logout', auth, (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  });
  res.json({ message: 'Logged out successfully' });
}
);

export default router;
