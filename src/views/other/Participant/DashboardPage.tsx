'use client';

import React, { useEffect, useState } from 'react';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import { Button, Box, CircularProgress, Alert } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { supabase } from 'lib/supabaseClient';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const DashboardAttendance = () => {
  const theme = useTheme();

  // State for Unit Location (Target)
  const [targetPosition, setTargetPosition] = useState<[number, number] | null>(null);
  const [targetRadius, setTargetRadius] = useState<number>(100);
  const [targetAddress, setTargetAddress] = useState('Loading location...');

  // State for Attendance
  const [attendance, setAttendance] = useState<any[]>([]);
  const [checkedIn, setCheckedIn] = useState(false);
  const [currentAttendanceId, setCurrentAttendanceId] = useState<number | null>(null);
  const [activityPlan, setActivityPlan] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Initial Fetch
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      // 1. Get Logged In User (Mocking via first user for now OR use Auth if available)
      // Since we don't have full Auth context, we'll fetch the *latest* created user or a hardcoded one for testing. 
      // Ideally this comes from useSession() or similar.
      // For this demo, let's assume we find a user with role 'Participants'.
      const { data: userData } = await supabase.from('users').select('*').eq('role', 'Participants').limit(1).single();

      if (userData) {
        setUserId(userData.id);

        // 2. Get User's Unit Location
        if (userData.unit) {
          const { data: unitData } = await supabase.from('units').select('*').eq('name', userData.unit).single();
          if (unitData && unitData.latitude && unitData.longitude) {
            setTargetPosition([unitData.latitude, unitData.longitude]);
            setTargetRadius(unitData.radius || 100);
            setTargetAddress(`${unitData.name} (Radius: ${unitData.radius || 100}m)`);
          } else {
            // Fallback for demo
            setTargetPosition([-6.974580, 107.630910]);
            setTargetAddress('Default: Telkom University (No Unit Configured)');
          }
        }

        // 3. Check Today's Attendance
        const today = new Date().toISOString().split('T')[0];
        const { data: attData } = await supabase
          .from('attendance')
          .select('*')
          .eq('user_id', userData.id)
          .eq('date', today)
          .single();

        if (attData) {
          setCheckedIn(true);
          setCurrentAttendanceId(attData.id);
          // If already checked out, maybe disable both? For now we allow check-out updates if needed or block it.
          if (attData.check_out_time) {
            // Already checked out fully
            setActivityPlan(attData.activity_plan || '');
          }
        }

        // 4. Fetch History
        const { data: history } = await supabase
          .from('attendance')
          .select('*')
          .eq('user_id', userData.id)
          .order('date', { ascending: false });
        if (history) setAttendance(history);
      }
      setLoading(false);
    };
    init();
  }, []);

  const handleCheckIn = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        // Verify Distance
        if (targetPosition) {
          const distance = calculateDistance(userLat, userLng, targetPosition[0], targetPosition[1]);
          console.log(`User at: ${userLat}, ${userLng}. Distance to target: ${distance}m`);

          if (distance <= targetRadius) {
            // ALLOW CHECK IN
            const now = new Date();
            const date = now.toISOString().split('T')[0];
            const time = now.toTimeString().split(' ')[0];
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const dayName = days[now.getDay()];

            const { data, error } = await supabase.from('attendance').insert([
              {
                user_id: userId,
                date: date,
                day: dayName,
                check_in_time: time,
                status: 'Present'
              }
            ]).select().single();

            if (error) {
              setErrorMsg('DB Error: ' + error.message);
            } else {
              setSuccessMsg(`Check-In Successful! Distance: ${Math.round(distance)}m`);
              setCheckedIn(true);
              setCurrentAttendanceId(data.id);
              // Refresh List
              const { data: history } = await supabase
                .from('attendance')
                .select('*')
                .eq('user_id', userId)
                .order('date', { ascending: false });
              if (history) setAttendance(history);
            }
          } else {
            setErrorMsg(`Check-In Failed! You are ${Math.round(distance)}m away from ${targetAddress}. Max radius: ${targetRadius}m.`);
          }
        } else {
          setErrorMsg('Target location not configured for your unit.');
        }
        setLoading(false);
      },
      (error) => {
        setErrorMsg('GPS Error: ' + error.message);
        setLoading(false);
      }
    );
  };

  const handleCheckOut = async () => {
    if (!activityPlan) {
      alert("Please fill in your Activity Plan first.");
      return;
    }
    setLoading(true);
    const now = new Date();
    const time = now.toTimeString().split(' ')[0];

    // Calculate working hours (Simple logic)
    // In real app, calculate diff between check_in_time and time

    const { error } = await supabase
      .from('attendance')
      .update({
        check_out_time: time,
        activity_plan: activityPlan
      })
      .eq('id', currentAttendanceId);

    if (error) {
      alert('Error Check-Out: ' + error.message);
    } else {
      setSuccessMsg('Check-Out Successful!');
      setCheckedIn(false); // Reset view or keep it as "Done for today"
      // Reset activity plan after successful checkout
      setActivityPlan('');
      // Refresh List
      const { data: history } = await supabase
        .from('attendance')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });
      if (history) setAttendance(history);
    }
    setLoading(false);
  };

  return (
    <>
      <MainCard border={false} shadow={theme.customShadows.z1} sx={{ width: '100%', maxWidth: 1200, margin: '0 auto', mb: 3 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Today's Attendance
        </Typography>

        {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
        {successMsg && <Alert severity="success" sx={{ mb: 2 }}>{successMsg}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 320, mb: 2 }}>
            <CircularProgress size={48} sx={{ mb: 2 }} />
            <Typography variant="body1">Loading...</Typography>
          </Box>
        ) : !checkedIn ? (
          <>
            {targetPosition && (
              <Box sx={{ width: '100%', height: 320, mb: 2, borderRadius: 2, overflow: 'hidden' }}>
                <MapContainer center={targetPosition} zoom={17} style={{ width: '100%', height: '100%' }} scrollWheelZoom={false}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={targetPosition}>
                    <Popup>
                      {targetAddress}
                    </Popup>
                  </Marker>
                </MapContainer>
              </Box>
            )}
            <Button variant="contained" color="primary" fullWidth size="large" onClick={handleCheckIn}>
              Check In Now
            </Button>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Today's Activity Plan</Typography>
              <textarea
                value={activityPlan}
                onChange={e => setActivityPlan(e.target.value)}
                placeholder="Describe your activity plan..."
                style={{ width: '100%', minHeight: 80, padding: 8, borderRadius: 8, border: '1px solid #ccc', resize: 'vertical' }}
              />
            </Box>
            <Button variant="contained" color="secondary" size="large" sx={{ height: 56 }} onClick={handleCheckOut}>
              Check Out
            </Button>
          </Box>
        )}
      </MainCard>

      <MainCard border={false} shadow={theme.customShadows.z1} sx={{ width: '100%', maxWidth: 1200, margin: '0 auto' }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Attendance History
        </Typography>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f5f5f5' }}>
            <tr>
              <th style={{ padding: 8, textAlign: 'left' }}>Date</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Day</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Check-In</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Check-Out</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Status</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Activity Plan</th>
            </tr>
          </thead>
          <tbody>
            {attendance.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 16, textAlign: 'center' }}>No attendance records available.</td>
              </tr>
            ) : (
              attendance.map((row, idx) => (
                <tr key={idx}>
                  <td style={{ padding: 8 }}>{row.date}</td>
                  <td style={{ padding: 8 }}>{row.day}</td>
                  <td style={{ padding: 8 }}>{row.check_in_time}</td>
                  <td style={{ padding: 8 }}>{row.check_out_time || '-'}</td>
                  <td style={{ padding: 8 }}>{row.status}</td>
                  <td style={{ padding: 8 }}>{row.activity_plan || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </MainCard>
    </>
  );
};

export default DashboardAttendance;

