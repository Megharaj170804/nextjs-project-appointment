export interface Appointment {
  _id?: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  duration: number; // in minutes
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: Date;
  updatedAt?: Date;
}

export interface AppointmentFormData {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
  booked?: boolean;
}

export interface AdminSettings {
  slotDuration: 15 | 30;
  startTime: string;
  endTime: string;
  blockedDates: string[];
}

export interface AdminUser {
  username: string;
  password: string;
}