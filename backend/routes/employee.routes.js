import express from 'express';
import Employee from '../models/Employee.js';
import auth from '../middleware/auth.js';
import isManager from '../middleware/isManager.js';
import { createNotification } from '../services/notification.service.js';

const router = express.Router();

// create new employee (manager only)
router.post('/', auth, isManager, async (req, res) => {
  try {
    const { firstName, lastName, email, position, department, contractStartDate, contractEndDate , employmentType , dateOfBirth , causeOfCDD, replacesEmployee } = req.body;
    
    //Validation: Check required fields
    if (!firstName || !lastName || !email || !employmentType || !contractStartDate || (employmentType !== 'CDI' && !contractEndDate) || !dateOfBirth || (employmentType === 'CDD' && !causeOfCDD) || (causeOfCDD === 'Replacement' && !replacesEmployee ) || !position || !department ) {
      return res.status(400).json({ 
        message: 'Missing required fields' 
      });
    }
    
    let replacedEmployee = null;
    if (causeOfCDD === 'Replacement') {
      // Only look up a replacement target when we really expect one
      replacedEmployee = await Employee.findById(replacesEmployee);
      if (!replacesEmployee || !replacedEmployee) {
        return res.status(400).json({ message: 'replacesEmployee must be a valid employee ID' });
      }
    }

    if (contractEndDate && new Date(contractEndDate) <= new Date(contractStartDate)) {
      return res.status(400).json({
        message: 'contractEndDate must be later than contractStartDate'
      });
    }

    if(employmentType === 'CDD' && causeOfCDD && causeOfCDD !== 'Replacement' && causeOfCDD !== 'Expansion') {
      return res.status(400).json({
        message: 'causeOfCDD must be either "Replacement" or "Expansion"'
      });
    }
    // Probation period cannot exceed 6 months
    if(employmentType === 'Probation'){
      const probationPeriod = (new Date(contractEndDate) - new Date(contractStartDate)) / (1000 * 60 * 60 * 24 * 30);
      if(probationPeriod > 6){
        return res.status(400).json({
          message: 'Probation period cannot exceed 6 months'
        });
      }
    }
    
    //Validation: Check if employee with same email already exists
    const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
    if (existingEmployee) {
      return res.status(400).json({ 
        message: 'An employee with this email already exists' 
      });
    }
    
    const employee = new Employee({
      firstName,
      lastName,
      email: email.toLowerCase(),
      position,
      department,
      contractStartDate,
      contractEndDate,
      employmentType,
      dateOfBirth,
      causeOfCDD,
      replacesEmployee
    });
    
    await employee.save();
    
    res.status(201).json({
      message: 'Employee created successfully',
      employee,
      nextStep: 'The employee must register with this email and use the employee ID to complete registration'
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// get all employees (manager only)
router.get('/', auth, isManager, async (req, res) => {
  const employees = await Employee.find();
  res.json(employees);
});

// update employee by id (manager only)
router.put('/:id', auth, isManager, async (req, res) => {

  try {
    const allowedUpdates = ['position', 'department', 'employmentType', 'employmentStatus', 'contractEndDate'];
    const update = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        update[key] = req.body[key];
      }
    }
    const currentemployee = await Employee.findById(req.params.id);
    if(!currentemployee) return res.status(404).json({ message: 'Employee not found' });
    
    if('position' in update && update.position == currentemployee.position) {
      return res.status(400).json({ message: 'Cannot set the same position' });
    }
    if('department' in update && update.department == currentemployee.department) {
      return res.status(400).json({ message: 'Cannot set the same department' });
    }
    if('employmentType' in update && update.employmentType == currentemployee.employmentType) {
      return res.status(400).json({ message: 'Cannot set the same employmentType' });
    }
    if('contractEndDate' in update && new Date(update.contractEndDate).getTime() === currentemployee.contractEndDate.getTime()) {
      return res.status(400).json({ message: 'Cannot set the same contractEndDate' });
    }
    if('employmentStatus' in update && update.employmentStatus == currentemployee.employmentStatus) {
      return res.status(400).json({ message: 'Cannot set the same employmentStatus' });
    }
    //validation: contractEndDate must be later than contractStartDate and current date
    if('contractEndDate' in update && (new Date(update.contractEndDate) <= currentemployee.contractStartDate || new Date(update.contractEndDate) <= new Date())) {
      return res.status(400).json({ message: 'contractEndDate must be later than contractStartDate and current date' });
    }
    //validation: CDD And CDI contract cannot be changed to Probation
    if('employmentType' in update && (currentemployee.employmentType === 'CDD' || currentemployee.employmentType === 'CDI') && update.employmentType==='Probation'){
      return res.status(400).json({ message: 'Cannot change employmentStatus of CDD Or CDI to Probation' });
    }
    //validation: Probation contract and CDI cannot be changed to CDD
    if('employmentType' in update && (currentemployee.employmentType === 'Probation' || currentemployee.employmentType === 'CDI') && update.employmentType==='CDD'){
      return res.status(400).json({ message: 'Cannot change employmentType of Probation Or CDI to CDD' });
    }
    //validator : cannot update up to twice contract end date if employmenttype = Probation
    if('contractEndDate' in update && currentemployee.employmentType === 'Probation'){
      if(currentemployee.contractUpdateCount >=2){
        return res.status(400).json({ message: 'Cannot update contractEndDate more than twice for Probation employmentType' });
      }else{
        update.contractUpdateCount = currentemployee.contractUpdateCount + 1;
        update.employmentStatus = 'active';
      }   
    }
    const messageupdates = [];
    if ('contractEndDate' in update){
      messageupdates.push(`Contract End Date changed to ${new Date(update.contractEndDate).toDateString()}`);
    }
    if('department' in update){
      messageupdates.push(`Department changed to ${update.department}`);
    }
    if('position' in update){
      messageupdates.push(`Position changed to ${update.position}`);
    }
    if('employmentType' in update){
        messageupdates.push(`Employment Type changed to ${update.employmentType}`);
    }
    if('employmentStatus' in update){
        messageupdates.push(`Employment Status changed to ${update.employmentStatus}`);
    }

    const updateemployee = await Employee.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true } 
    ).populate('user');
    if (!updateemployee) return res.status(404).json({ message: 'Employee not found' });
    if(updateemployee.user){
      await createNotification({
        receivers: [updateemployee.user._id],
        sourceType: 'system',
        title: 'Employee Profile Updated',
        message: `Your employee profile has been updated: ${messageupdates.join(', ')}.`
      });
    }
    res.json(updateemployee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// delete employee by id (manager only)
router.delete('/:id', auth, isManager, async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});



export default router;
