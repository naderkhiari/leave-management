import cron from 'node-cron';
import NonWorkingDay from '../models/NonWorkingDay.js';

// Cron job to run at the start of year (1 January at 00:00) to add official holidays
cron.schedule('0 0 1 1 *', async () => {
    try {
        const currentYear = new Date().getFullYear();

        // Official holidays to add
        const officialHolidays = [
            {
                date: new Date(currentYear, 2, 20), // 20 March
                name: 'Independence Day',
                type: 'official',
                description: 'National Independence Day / عيد الاستقلال الوطني'
            },
            {
                date: new Date(currentYear, 3, 9), // 9 April
                name: 'Martyrs\' Day',
                type: 'official',
                description: 'Martyrs\' Day - Commemoration of national martyrs / يوم الشهداء - إحياء ذكرى الشهداء الوطنيين'
            },
            {
                date: new Date(currentYear, 4, 1), // 1 May
                name: 'Labor Day',
                type: 'official',
                description: 'International Workers\' Day / عيد العمال الدولي',
            },
            {
                date: new Date(currentYear, 6, 25), // 25 July
                name: 'Republic Day',
                type: 'official',
                description: 'Republic Day - Celebration of the republic / عيد الجمهورية - الاحتفال بالجمهورية',
            },
            {
                date: new Date(currentYear, 9, 15), // 15 October
                name: 'Evacuation Day',
                type: 'official',
                description: 'Commemoration of the evacuation of foreign troops / إحياء ذكرى إجلاء القوات الأجنبية'
            },
            {
                date: new Date(currentYear, 10, 17), // 17 November
                name: 'Revolution Day',
                type: 'official',
                description: 'Anniversary of the 17th November Revolution / ذكرى ثورة 17 نوفمبر'
            },
            {
                date: new Date(currentYear, 0, 1), // 1 January
                name: 'New Year\'s Day',
                type: 'official',
                description: 'Celebration of the New Year / الاحتفال برأس السنة الميلادية',
            },
            {
                date: new Date(currentYear, 5, 26), // 26 June
                name: 'Nouvel An hégirien',
                type: 'official',
                description: 'Celebration of the Islamic New Year / الاحتفال بالسنة الهجرية الجديدة',
            },
            {
                date: new Date(currentYear, 7, 13), // 13 August
                name: 'women\'s Day',
                type: 'official',
                description: 'Celebration of women\'s contributions to society / الاحتفال بمساهمات المرأة في المجتمع',
            },
            {
                date: new Date(currentYear, 8, 4), // 4 September
                name: 'Mouled El Nabi (Prophet\'s Birthday)',
                type: 'official',
                description: 'Celebration of the birth of the Prophet Muhammad / الاحتفال بميلاد النبي محمد',
            }
        ];

        for (const holiday of officialHolidays) {
            await NonWorkingDay.create({
                date: holiday.date,
                name: holiday.name,
                type: holiday.type,
                description: holiday.description
            });
        }

        console.log('Official holidays initialization completed successfully');
    } catch (error) {
        console.error('Error adding official holidays:', error);
    }
});

export default {};
