import cron from 'node-cron';
import Employee from '../models/Employee.js';
import Leave from '../models/Leave.js';
import { createNotification } from '../services/notification.service.js';

// Cron job to run at the start of year to reset paidWorkingDay to 0
cron.schedule('0 0 1 1 *', async () => {
    try {
        await Employee.updateMany(
            { employmentStatus: 'active' },
            {
                $set: {
                    paidWorkingDay: 0
                }
            }
        );
        console.log('Paid working days reset successfully at the start of the year');
    } catch (error) {
        console.error('Error resetting paid working days:', error);
    }
});

//cron job run every end month to add working days for active employees
cron.schedule('0 0 28-31 * *', async () => {
    try {
        const now = new Date();
        if (now.getDate() !== new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()) {
            return; // Not the last day of the month
        }
        // Add paidWorkingDay for each active employee per day based on age
        const activeEmployees = await Employee.find({ employmentStatus: 'active' });
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        for (const employee of activeEmployees) {
            const leavesThisMonth = await Leave.find({
            employeeId: employee._id,
            startDate: { $lte: endOfMonth },
            endDate: { $gte: startOfMonth },
            status: 'approved',
            type: 'unpaid'
            });
            // Calculate age from date of birth
            const dob = new Date(employee.dateOfBirth);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            if (
              today.getMonth() < dob.getMonth() || 
              (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())
            ) {
                age--;
            }

            if(leavesThisMonth.length > 0){
                continue; 
            }else{
                // Add paid working days based on age
                if (age >= 21) {
                    employee.paidWorkingDay += 1;
                } else if (age < 18) {
                    employee.paidWorkingDay += 2;
                } else {
                    employee.paidWorkingDay += 1.5;
                }
            }   
            await employee.save();
        }
        console.log('Monthly working days addition completed successfully');
    } catch (error) {
        console.error('Error updating monthly working days:', error);
    }
});


// Cron job to run daily at 1 AM to update bonusWorkingDay based on seniority
cron.schedule('0 1 * * *', async () => {
    try {
        const activeEmployees = await Employee.find({ employmentStatus: { $ne: 'suspended' } }).populate('user');

        for (const employee of activeEmployees) {
            
            // Calculate years of service
            const currentDate = new Date();
            const startedContractDate = new Date(employee.contractStartDate);
            let yearsOfService = currentDate.getFullYear() - startedContractDate.getFullYear();

            // Adjust if anniversary hasn't occurred yet this year
            if (
                currentDate.getMonth() < startedContractDate.getMonth() || 
                (currentDate.getMonth() === startedContractDate.getMonth() && currentDate.getDate() < startedContractDate.getDate())
            ) {
                yearsOfService--;
            }

            // Calculate additional days for seniority: 1 extra day every 5 years, max 18 days with paiedWorkingDay
            const additionalDays = Math.floor(yearsOfService / 5);
            const newBonusWorkingDay = Math.min(additionalDays, 18);

            // Check if bonusWorkingDay has changed (new seniority milestone reached)
            if (newBonusWorkingDay > (employee.bonusWorkingDay || 0)) {
                const previousBonus = employee.bonusWorkingDay || 0;
                const daysGranted = newBonusWorkingDay - previousBonus;

                // Update bonusWorkingDay only when it increases
                employee.bonusWorkingDay = newBonusWorkingDay;
                if(employee.user){
                    // Send notification only once when a new seniority milestone is reached
                    await createNotification({
                        receivers: [employee.user._id],
                        sourceType: 'system',
                        title: 'Additional Working Day Granted for Seniority',
                        message: `You have been granted ${daysGranted} additional day(s) after ${yearsOfService} year(s) of continuous service. Total bonus days: ${newBonusWorkingDay}. Congratulations!`
                    });
                }
                
            }

            await employee.save();
        }

        console.log('Working days cron completed successfully');
    } catch (error) {
        console.error('Error updating working days:', error);
    }
});

export default {};
