import express from 'express';
import Leave from '../models/Leave.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';
import isEmployee from '../middleware/isEmployee.js';
import isManager from '../middleware/isManager.js';
import {getNonWorkingDaysInRange, isNonWorkingDayFromSet , isNonWorkingDay } from '../utils/NonWorkingDays.js';
import { createNotification } from '../services/notification.service.js';

const router = express.Router();

//ajouter les routes de gestion des congés
router.post('/', auth, isEmployee, async (req, res) => {
  try {
    const { type, startDate, endDate, employeeComment } = req.body;
    if(!type || !startDate || !endDate) {
      return res.status(400).json({ message: 'type, startDate and endDate are required' });
    }
    
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);
    const nowObj = new Date();
    
    if(endDateObj < startDateObj) {
      return res.status(400).json({ message: 'endDate must be after startDate' });
    }
    if(startDateObj < nowObj) {
      return res.status(400).json({ message: 'startDate cannot be in the past' });
    }
    if(startDateObj.getFullYear() != nowObj.getFullYear() || endDateObj.getFullYear() != nowObj.getFullYear() ){
      return res.status(400).json({ message: 'start Date and end Date must be within the current year and same year' });
    }
    const employee = await Employee.findOne({ user: req.user.id });

    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }
    
    if (employee.employmentStatus !== 'active') {
      return res.status(403).json({ message: 'Your employee account is inactive. Please contact your manager.' });
    }
    // check for overlapping leaves
    const overlappingLeaves = await Leave.find({
      employeeId: employee._id,
      status: { $in: ['approved', 'pending'] },
      $or: [
        { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } }
      ]
    });
    if (overlappingLeaves.length > 0) {
      return res.status(400).json({ message: 'You have overlapping leave requests during this period.' });
    }
    if(type === 'annual') {
      // annual leave cannot start before completing one month of work (actual working days)
      const contractStartDate = new Date(employee.contractStartDate);
      const requestedStartDate = new Date(startDate);

      const oneMonthAfterStart = new Date(contractStartDate);
      oneMonthAfterStart.setMonth(oneMonthAfterStart.getMonth() + 1);

      const nonWorkingSet = await getNonWorkingDaysInRange(
        contractStartDate,
        oneMonthAfterStart
      );

      let currentDate = new Date(contractStartDate);
      currentDate.setHours(0, 0, 0, 0);

      while (currentDate < oneMonthAfterStart) {
        if (isNonWorkingDayFromSet(currentDate, nonWorkingSet)) {
          oneMonthAfterStart.setDate(oneMonthAfterStart.getDate() + 1);
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }

      if (requestedStartDate < oneMonthAfterStart) {
        return res.status(400).json({
          message: 'Annual leave cannot start before completing one month of work (actual working days)'
        });
      }



      //minimum 6 days for annual leave
      if(new Date(endDate) - new Date(startDate) < 6 * 24 * 60 * 60 * 1000){
        return res.status(400).json({ message: 'Annual leave must be at least 6 days' });
      }
      //calcul total des jours de congé annuels demandés depuis la base de données
      const currentYear = new Date().getFullYear();
      const leavesThisYear = await Leave.find({
        employeeId: employee._id,
        type: 'annual',
        startDate: { $gte: new Date(currentYear, 0, 1) },
        endDate: { $lte: new Date(currentYear, 11, 31) },
        status: { $in: ['approved', 'pending'] }
      });
      
      // Get all non-working days for this year once (optimized)
      const yearStart = new Date(currentYear, 0, 1);
      const yearEnd = new Date(currentYear, 11, 31);
      const yearNonWorkingDaysSet = await getNonWorkingDaysInRange(yearStart, yearEnd);
      
      let totalDaysRequested = 0;

      for (const leave of leavesThisYear) {
        let currentDate = new Date(leave.startDate);
        const endDate = new Date(leave.endDate);

        currentDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        while (currentDate <= endDate) {
          if (!isNonWorkingDayFromSet(currentDate, yearNonWorkingDaysSet)) {
            totalDaysRequested += 1;
          }

          currentDate.setDate(currentDate.getDate() + 1);
        }
      }

      if(totalDaysRequested>employee.paidWorkingDay+employee.bonusWorkingDay){
        return res.status(400).json({ message: 'You have exceeded your annual leave entitlement based on your paid and bonus working days.' });
      }  
    }else if(type === 'sick'){
      //sick leave cannot exceed 90 days per year with non-working days
      const currentYear = new Date().getFullYear();
      const sickLeavesThisYear = await Leave.find({
        employeeId: employee._id,
        type: 'sick',
        startDate: { $gte: new Date(currentYear, 0, 1) },
        endDate: { $lte: new Date(currentYear, 11, 31) },
        status: { $in: ['approved', 'pending'] }
      });
      // calculate total sick days including non-working days
      let totalSickDays = 0;
      for (const leave of sickLeavesThisYear) {
        const leaveStartDate = new Date(leave.startDate);
        const leaveEndDate = new Date(leave.endDate);
        let currentDate = new Date(leaveStartDate);
        while (currentDate <= leaveEndDate) {
          totalSickDays += 1;
          currentDate.setDate(currentDate.getDate() + 1);
        }
      }
      const requestedSickDays = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;
      if(totalSickDays + requestedSickDays > 90){
        return res.status(400).json({ message: 'Sick leave cannot exceed 90 days per year' });
      }
    }

    const leave = new Leave({
      type,
      startDate,
      endDate,
      employeeComment,
      employeeId: employee._id
    });
    await leave.save();
    const manager = await User.findOne({ role: 'manager' });
    if(manager){
      await createNotification({
        receivers: [manager._id],
        sourceType: 'system',
        title: 'New Leave Request',
        message: `Employee ${employee.firstName} ${employee.lastName} has requested a new leave ${type} from ${new Date(startDate).toDateString()} to ${new Date(endDate).toDateString()}. Please review and approve or reject the request.`
      });
    }
    res.status(201).json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// get all leaves (manager only)
router.get('/all', auth, isManager, async (req, res) => {
  try {
    const leaves = await Leave.find().populate('employeeId', 'firstName lastName email');
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// get leaves for current employee
router.get('/', auth, isEmployee, async (req, res) => {
  try {
    const employee = await Employee.findOne({ user: req.user.id });

    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }

    const leaves = await Leave.find({ employeeId: employee._id });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update leave by id (only for managers)
router.put('/:id', auth, isManager, async (req, res) => {
  try {
    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      {
        status: req.body.status,
        managerComment: req.body.managerComment
      },
      { new: true }
    ).populate('employeeId');

    //if leave startdate is in the past, do not allow update
    if (new Date(leave.startDate) < new Date()) {
      return res.status(400).json({ message: 'Cannot update leave that has already started' });
    }

    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    if (leave.employeeId && leave.employeeId.user) {
      await createNotification({
        receivers: [leave.employeeId.user._id],
        sourceType: 'system',
        title: 'Leave Request Updated',
        message: `Your leave request from ${new Date(leave.startDate).toDateString()} to ${new Date(leave.endDate).toDateString()} has been ${req.body.status} by your manager.`
      });
    }
    res.json(leave);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


// delete leave by id
router.delete('/:id', auth, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    //do not allow deletion if status is not pending
    if (leave.status !== 'pending') {
      return res.status(403).json({ message: 'Cannot delete leave that is not pending' });
    }

    // if user is manager
    if (req.user.role === 'manager') {
      await leave.deleteOne();
      await createNotification({
        receivers: [leave.employeeId.user],
        sourceType: 'system',
        title: 'Leave Request Deleted',
        message: `Your leave request from ${new Date(leave.startDate).toDateString()} to ${new Date(leave.endDate).toDateString()} has been deleted by your manager.`
      }); 
      return res.json({ message: 'Leave deleted successfully by manager' });
    }

    // if regular employee
    const employee = await Employee.findOne({ user: req.user.id });
    if (!employee || leave.employeeId.toString() !== employee._id.toString()) {
      return res.status(403).json({ message: 'Access denied: not your leave' });
    }

    // successful deletion for regular employee
    await leave.deleteOne();
    res.json({ message: 'Your leave deleted successfully' });

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


export default router;
