import { Router, Request, Response } from 'express';
import User from '../models/user';
import { auth } from '../middleware/auth';

interface IUserDocument extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tokens: { token: string }[];
  comparePassword(password: string): Promise<boolean>;
  generateAuthToken(): Promise<string>;
}

interface AuthRequest extends Request {
  user?: IUserDocument;
  token?: string;
}

const router = Router();

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create new user
    const user = new User({
      email,
      password,
      firstName,
      lastName
    });

    // Save user and generate token
    await user.save();
    const token = await user.generateAuthToken();

    res.status(201).json({ user, token });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Registration failed' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      throw new Error('Invalid login credentials');
    }

    const token = await user.generateAuthToken();
    res.json({ user, token });
  } catch (error: any) {
    res.status(401).json({ error: error.message || 'Login failed' });
  }
});

// Get current user profile
router.get('/me', auth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    res.json(req.user);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Could not get profile' });
  }
});

// Logout from current device
router.post('/logout', auth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.token) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    req.user.tokens = req.user.tokens.filter(
      (token: { token: string }) => token.token !== req.token
    );

    await req.user.save();
    res.json({ message: 'Logged out successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Logout failed' });
  }
});

// Logout from all devices
router.post('/logoutAll', auth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    req.user.tokens = [];
    await req.user.save();
    res.json({ message: 'Logged out from all devices successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Logout failed' });
  }
});

// Update user profile
router.patch('/me', auth, async (req: AuthRequest, res: Response) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ['firstName', 'lastName', 'email', 'password'];
  const isValidOperation = updates.every(update => allowedUpdates.includes(update));

  if (!isValidOperation) {
    return res.status(400).json({ error: 'Invalid updates' });
  }

  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    updates.forEach((update: string) => {
      if (req.user && update in req.body) {
        (req.user as any)[update] = req.body[update];
      }
    });

    await req.user.save();
    res.json(req.user);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Update failed' });
  }
});

export default router;
