'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppointmentForm from '@/components/AppointmentForm';
import AdminDashboard from '@/components/AdminDashboard';
import AdminLogin from '@/components/AdminLogin';
import { Calendar, Settings, Clock, Users, Shield, Filter, CheckCircle } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('user');
  const [refreshAdmin, setRefreshAdmin] = useState(0);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const handleAppointmentSuccess = () => {
    setRefreshAdmin(prev => prev + 1);
  };

  const handleAdminLogin = () => {
    setIsAdminLoggedIn(true);
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setActiveTab('user');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Appointment Scheduler
        </h1>
       
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
          <TabsTrigger 
            value="user" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
          >
            Book Appointment
          </TabsTrigger>
          <TabsTrigger 
            value="admin"
            className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
          >
            Admin Panel
          </TabsTrigger>
        </TabsList>

        <TabsContent value="user" className="space-y-6">
          <div className="flex justify-center items-center min-h-[60vh]">
            <div className="w-full max-w-md">
              <AppointmentForm onSuccess={handleAppointmentSuccess} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="admin" className="space-y-6">
          {!isAdminLoggedIn ? (
            <AdminLogin onLogin={handleAdminLogin} />
          ) : (
            <AdminDashboard key={refreshAdmin} onLogout={handleAdminLogout} />
          )}
        </TabsContent>
      </Tabs>

      {/* ...removed feature cards... */}
    </div>
  );
}