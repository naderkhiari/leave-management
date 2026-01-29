import NonWorkingDay from '../models/NonWorkingDay.js';


const isNonWorkingDay = async (date) => {
  // Check if the date is a Sunday 
  const day = date.getDay();
  if (day === 0) return true;
  
  // Check if the date exists in NonWorkingDay collection
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const exists = await NonWorkingDay.exists({
    date: {
      $gte: startOfDay,
      $lte: endOfDay
    }
  });

  return !!exists;
};

// Optimized function to get all non-working days for a date range
const getNonWorkingDaysInRange = async (startDate, endDate) => {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const nonWorkingDays = await NonWorkingDay.find({
    date: {
      $gte: start,
      $lte: end
    }
  }).lean();

  // Create a Set of date strings for fast lookup
  const nonWorkingDatesSet = new Set(
    nonWorkingDays.map(nwd => new Date(nwd.date).toDateString())
  );

  return nonWorkingDatesSet;
};

// Check if a date is non-working using a pre-fetched Set (no async needed)
const isNonWorkingDayFromSet = (date, nonWorkingDatesSet) => {
  // Check if Sunday
  if (date.getDay() === 0) return true;
  
  // Check if in the set
  return nonWorkingDatesSet.has(date.toDateString());
};


export {
  isNonWorkingDay,
  getNonWorkingDaysInRange,
  isNonWorkingDayFromSet
};
