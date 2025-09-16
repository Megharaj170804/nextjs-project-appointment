import { Appointment } from '@/types/appointment';

export function generateTimeSlots(
  date: string,
  appointments: Appointment[],
  slotDuration: 15 | 30 = 30,
  startTime: string = '09:00',
  endTime: string = '21:00'
) {
  const slots = [];
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  const startTimeMinutes = startHour * 60 + startMinute;
  const endTimeMinutes = endHour * 60 + endMinute;
  
  // Get booked slots for the specific date
  const bookedSlots = appointments
    .filter(apt => apt.date === date && apt.status !== 'cancelled')
    .map(apt => apt.time);
  
  for (let minutes = startTimeMinutes; minutes < endTimeMinutes; minutes += slotDuration) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const timeString = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    
    slots.push({
      time: timeString,
      available: !bookedSlots.includes(timeString),
      booked: bookedSlots.includes(timeString)
    });
  }
  
  return slots;
}

export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
}

export function isToday(dateString: string): boolean {
  const today = new Date();
  const date = new Date(dateString);
  return date.toDateString() === today.toDateString();
}

export function isTomorrow(dateString: string): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const date = new Date(dateString);
  return date.toDateString() === tomorrow.toDateString();
}