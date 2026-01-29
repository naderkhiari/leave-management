import cron from 'node-cron';
import Employee from '../models/Employee.js';
import { createNotification } from '../services/notification.service.js';
import User from '../models/User.js';

// Cron job to run daily at 1 AM to handle contract status changes
cron.schedule('0 1 * * *', async () => {
    try {
        const manager = await User.findOne({ role: 'manager' });
        const now = new Date();

        // Suspend contracts that have ended
        const expiredContracts = await Employee.find({
            employmentType: { $in: ['CDD', 'Probation'] },
            contractEndDate: { $lt: now },
            employmentStatus: 'active'
        });

        for (const employee of expiredContracts) {
            employee.employmentStatus = 'suspended';
            await employee.save();

            // Notify manager about contract expiration
            if (manager) {
                await createNotification({
                    receivers: [manager._id],
                    sourceType: 'system',
                    title: 'Contract Ended',
                    message: `Employee ${employee.firstName} ${employee.lastName}'s contract has ended. Status set to suspended. Please decide whether to convert to CDI, terminate, or extend.`
                });
            }
            // Notify employee about contract expiration
            if (employee.user) {
                await createNotification({
                    receivers: [employee.user._id],
                    sourceType: 'system',
                    title: 'Contract Ended',
                    message: `Your contract has ended. Your employment status is now suspended. Please contact HR for further details.`
                });
            }
        }

        // Activate contracts that have started
        const startedContracts = await Employee.find({
            contractStartDate: { $lte: now },
            contractEndDate: { $gt: now },
            employmentStatus: { $ne: 'active' }
        }).populate('user');

        for (const employee of startedContracts) {
            employee.employmentStatus = 'active';
            await employee.save();
            if(employee.user){
                // Notify employee about contract activation
                await createNotification({
                receivers: [employee.user._id],
                sourceType: 'system',
                title: 'Contract Activated',
                message: `Your contract is now active. Welcome!`
                });
            }    
        }

        // Change contract status to suspended if the CDD contract has passed 4 years from start date
        const fourYearAgo = new Date();
        fourYearAgo.setFullYear(now.getFullYear() - 4);

        const cdiEligibleContracts = await Employee.find({
            employmentType: 'CDD',
            contractStartDate: { $lte: fourYearAgo },
            employmentStatus: 'active'
        });

        for (const employee of cdiEligibleContracts) {
            employee.employmentStatus = 'suspended';
            await employee.save();
            if(employee.user){
                await createNotification({
                    receivers: [employee.user._id],
                    sourceType: 'system',
                    title: 'Contract Updated to suspended',
                    message: `Your contract has been updated to suspended after 4 years of service. Please contact HR for further details.`
                });
            }
            if(manager){
                await createNotification({
                    receivers: [manager._id],
                    sourceType: 'system',
                    title: 'Employee Contract Updated to suspended',
                    message: `Employee ${employee.firstName} ${employee.lastName}'s contract has been updated to suspended after 4 years of service. Please take necessary actions.`
                });
            }  
        }

        console.log('Contract status cron completed successfully');
    } catch (error) {
        console.error('Error updating contract status:', error);
    }
});

export default {};
