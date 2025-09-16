'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Calendar, Clock, User, Edit, Trash2, RefreshCw, Filter, LogOut, Mail, Phone } from 'lucide-react';
import { Appointment } from '@/types/appointment';
import { formatDate, formatTime, isToday, isTomorrow } from '@/lib/timeSlots';

const appointmentUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  status: z.enum(['pending', 'confirmed', 'cancelled']),
});

type AppointmentUpdateData = z.infer<typeof appointmentUpdateSchema>;

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [filter, setFilter] = useState<'all' | 'today' | 'tomorrow' | 'custom'>('all');
  const [customDate, setCustomDate] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<AppointmentUpdateData>({
    resolver: zodResolver(appointmentUpdateSchema),
  });

  const fetchAppointments = async (filterType?: string, date?: string) => {
    try {
      setLoading(true);
      let url = '/api/appointments';
      const params = new URLSearchParams();
      
      if (filterType === 'today') {
        params.append('filter', 'today');
      } else if (filterType === 'tomorrow') {
        params.append('filter', 'tomorrow');
      } else if (filterType === 'custom' && date) {
        params.append('date', date);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleFilterChange = (newFilter: 'all' | 'today' | 'tomorrow' | 'custom') => {
    setFilter(newFilter);
    if (newFilter === 'custom') {
      if (customDate) {
        fetchAppointments('custom', customDate);
      }
    } else {
      fetchAppointments(newFilter === 'all' ? undefined : newFilter);
    }
  };

  const handleCustomDateChange = (date: string) => {
    setCustomDate(date);
    if (filter === 'custom') {
      fetchAppointments('custom', date);
    }
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setValue('name', appointment.name);
    setValue('email', appointment.email);
    setValue('phone', appointment.phone);
    setValue('date', appointment.date);
    setValue('time', appointment.time);
    setValue('status', appointment.status);
    setIsUpdateDialogOpen(true);
  };

  const handleUpdate = async (data: AppointmentUpdateData) => {
    if (!editingAppointment) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`/api/appointments/${editingAppointment._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        await fetchAppointments(filter === 'all' ? undefined : filter, filter === 'custom' ? customDate : undefined);
        setIsUpdateDialogOpen(false);
        setEditingAppointment(null);
        reset();
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (appointmentId: string) => {
    try {
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchAppointments(filter === 'all' ? undefined : filter, filter === 'custom' ? customDate : undefined);
      }
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-lg text-gray-600">Loading appointments...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <div className="flex gap-2">
          <Button
            onClick={() => fetchAppointments(filter === 'all' ? undefined : filter, filter === 'custom' ? customDate : undefined)}
            className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700"
          >
            Refresh
          </Button>
          <Button
            onClick={onLogout}
            variant="outline"
            className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
          >
            Logout
          </Button>
        </div>
      </div>

      {/* Filter Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Filter by:</span>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleFilterChange('all')}
              className={filter === 'all' ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              All
            </Button>
            <Button
              variant={filter === 'today' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleFilterChange('today')}
              className={filter === 'today' ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              Today
            </Button>
            <Button
              variant={filter === 'tomorrow' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleFilterChange('tomorrow')}
              className={filter === 'tomorrow' ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              Tomorrow
            </Button>
            <Button
              variant={filter === 'custom' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleFilterChange('custom')}
              className={filter === 'custom' ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              Custom Date
            </Button>
          </div>

          {filter === 'custom' && (
            <Input
              type="date"
              value={customDate}
              onChange={(e) => handleCustomDateChange(e.target.value)}
              className="w-auto"
            />
          )}
        </div>
      </Card>

      {appointments.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-xl text-gray-600">No appointments found</p>
            <p className="text-gray-500 mt-2">
              {filter === 'all' 
                ? 'Appointments will appear here once users start booking.'
                : `No appointments found for the selected ${filter === 'custom' ? 'date' : filter}.`
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {appointments.map((appointment) => (
            <Card key={appointment._id} className="shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <User className="w-5 h-5 text-blue-600" />
                    {appointment.name}
                  </CardTitle>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                    {appointment.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{appointment.email}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm">{appointment.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(appointment.date)}</span>
                  {isToday(appointment.date) && (
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">Today</span>
                  )}
                  {isTomorrow(appointment.date) && (
                    <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded">Tomorrow</span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{formatTime(appointment.time)}</span>
                </div>
                <div className="flex gap-2 pt-4">
                  <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(appointment)}
                        className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Update Appointment</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleSubmit(handleUpdate)} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit-name">Full Name</Label>
                          <Input
                            id="edit-name"
                            {...register('name')}
                            className={errors.name ? 'border-red-500' : ''}
                          />
                          {errors.name && (
                            <p className="text-sm text-red-500">{errors.name.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-email">Email</Label>
                          <Input
                            id="edit-email"
                            type="email"
                            {...register('email')}
                            className={errors.email ? 'border-red-500' : ''}
                          />
                          {errors.email && (
                            <p className="text-sm text-red-500">{errors.email.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-phone">Phone</Label>
                          <Input
                            id="edit-phone"
                            {...register('phone')}
                            className={errors.phone ? 'border-red-500' : ''}
                          />
                          {errors.phone && (
                            <p className="text-sm text-red-500">{errors.phone.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-date">Date</Label>
                          <Input
                            id="edit-date"
                            type="date"
                            min={new Date().toISOString().split('T')[0]}
                            {...register('date')}
                            className={errors.date ? 'border-red-500' : ''}
                          />
                          {errors.date && (
                            <p className="text-sm text-red-500">{errors.date.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-time">Time</Label>
                          <Input
                            id="edit-time"
                            type="time"
                            {...register('time')}
                            className={errors.time ? 'border-red-500' : ''}
                          />
                          {errors.time && (
                            <p className="text-sm text-red-500">{errors.time.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="edit-status">Status</Label>
                          <select
                            id="edit-status"
                            {...register('status')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                        <div className="flex gap-2 pt-4">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsUpdateDialogOpen(false)}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={isUpdating}
                            className="flex-1 bg-blue-600 hover:bg-blue-700"
                          >
                            {isUpdating ? 'Updating...' : 'Update'}
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Appointment</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this appointment for {appointment.name}? 
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => appointment._id && handleDelete(appointment._id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}