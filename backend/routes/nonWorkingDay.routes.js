import express from 'express';
import NonWorkingDay from '../models/NonWorkingDay.js';
import auth from '../middleware/auth.js';
import isManager from '../middleware/isManager.js';
import { createNotification } from '../services/notification.service.js';
const router = express.Router();

// Create a new non-working day (manager only)
router.post('/', auth, isManager, async (req, res) => {
    try {
        const { date, name, type ,description } = req.body;
        if (!date || !name) {
            return res.status(400).json({ message: 'Date and name are required' });
        }
        const existingDay = await NonWorkingDay.findOne({ date: new Date(date).setHours(0,0,0,0) });
        if (existingDay) {
            return res.status(400).json({ message: 'Non-working day already exists for this date' });
        }
        const newNonWorkingDay = new NonWorkingDay({
            date: new Date(date).setHours(0,0,0,0),
            name,
            type,
            description
        });
        await newNonWorkingDay.save();
        await createNotification({
            receivers: [],
            sourceType: 'system',
            title: 'New Non-Working Day Added',
            message: `A new non-working day "${name}" has been added on ${new Date(date).toDateString()}.`
        });
        res.status(201).json(newNonWorkingDay);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all non-working days
router.get('/', auth, async (req, res) => {
    try {
        const nonWorkingDays = await NonWorkingDay.find().sort({ date: 1 });
        res.json(nonWorkingDays);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;