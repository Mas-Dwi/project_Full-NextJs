
'use client';
import React, { useEffect, useState } from 'react';
import { supabase } from 'lib/supabaseClient';

// MATERIAL - UI

import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import MainCard from 'components/MainCard';
import { TextField, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CustomBreadcrumbs from 'components/@extended/CustomBreadcrumbs';
import dynamic from 'next/dynamic';

// Dynamic import for Leaflet component (No SSR)
const LocationPicker = dynamic(() => import('components/LocationPicker'), { ssr: false });
// ==============================|| SAMPLE PAGE ||============================== //


const DashboardView = () => {
  const theme = useTheme();
  const [openUser, setOpenUser] = React.useState(false);
  const [openUnit, setOpenUnit] = React.useState(false);
  const [totalParticipants, setTotalParticipants] = useState<number>(0);
  const [totalSupervisors, setTotalSupervisors] = useState<number>(0);
  const [totalUnits, setTotalUnits] = useState<number>(0);

  // Add User Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Participants');
  const [startDate, setStartDate] = useState('');

  const [endDate, setEndDate] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [unitsList, setUnitsList] = useState<any[]>([]);

  // Add Unit Form State
  const [unitName, setUnitName] = useState('');
  const [unitDescription, setUnitDescription] = useState('');
  const [unitManager, setUnitManager] = useState('');
  const [unitEmployee, setUnitEmployee] = useState('');
  const [unitLatitude, setUnitLatitude] = useState('');
  const [unitLongitude, setUnitLongitude] = useState('');
  const [unitRadius, setUnitRadius] = useState('100');

  // Move fetchStats outside useEffect to be reusable
  const fetchStats = async () => {
    // 1. Fetch count of Participants
    const { count: countParticipants, error: errorParticipants } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'Participants');

    if (!errorParticipants) setTotalParticipants(countParticipants || 0);

    // 2. Fetch count of Supervisors
    const { count: countSupervisors, error: errorSupervisors } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'Supervisors');

    if (!errorSupervisors) setTotalSupervisors(countSupervisors || 0);

    // 3. Fetch count of Units
    const { count: countUnits, error: errorUnits } = await supabase
      .from('units')
      .select('*', { count: 'exact', head: true });

    if (!errorUnits) {
      setTotalUnits(countUnits || 0);
    }

    // 4. Fetch Units List for Dropdown
    const { data: unitsData } = await supabase.from('units').select('name');
    if (unitsData) setUnitsList(unitsData);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSaveUser = async () => {
    // Basic validation
    if (!email || !password || !role) {
      alert("Please fill in Email, Password, and Role");
      return;
    }

    // Insert to Supabase
    // NOTE: This assumes columns 'password', 'internship_start', 'internship_end' exist in 'users' table
    const { error } = await supabase.from('users').insert([
      {
        email,
        role,
        // In a real app, hash the password!
        password,
        internship_start: startDate || null,
        internship_end: endDate || null,
        unit: selectedUnit || null
      }
    ]);

    if (error) {
      console.error('Error adding user:', error.message);
      alert('Failed to save user: ' + error.message);
    } else {
      console.log('User saved successfully');
      setOpenUser(false);
      // Reset form
      setEmail('');
      setPassword('');
      setStartDate('');
      setEndDate('');
      setSelectedUnit('');
      // Refresh stats
      fetchStats();
    }
  };

  const handleSaveUnit = async () => {
    if (!unitName) {
      alert("Please fill in Unit Name");
      return;
    }

    const { error } = await supabase.from('units').insert([
      {
        name: unitName,
        description: unitDescription,
        manager: unitManager,
        employee: unitEmployee,
        latitude: unitLatitude ? parseFloat(unitLatitude) : null,
        longitude: unitLongitude ? parseFloat(unitLongitude) : null,
        radius: unitRadius ? parseInt(unitRadius) : 100
      }
    ]);

    if (error) {
      console.error('Error adding unit:', error.message);
      alert('Failed to save unit: ' + error.message);
    } else {
      console.log('Unit saved successfully');
      setOpenUnit(false);
      setUnitName('');
      setUnitDescription('');
      setUnitManager('');
      setUnitEmployee('');
      setUnitLatitude('');
      setUnitLongitude('');
      setUnitRadius('100');
      fetchStats();
    }
  };

  return (
    <>
      <MainCard border={false} shadow={theme.customShadows.z1} sx={{ mb: 3, p: 0 }}>
        <CustomBreadcrumbs
          items={['Dashboard', 'Report']}
          showDate
          showExport
        />
      </MainCard>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr)', gap: 24, marginBottom: 24 }}>
        <MainCard border={false} shadow={theme.customShadows.z1} sx={{ height: '100%' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 24, verticalAlign: 'middle' }}>groups</span>
            Total Participants
          </Typography>
          <Typography variant="h4" sx={{ mt: 1 }}>{totalParticipants}</Typography>
        </MainCard>
        <MainCard border={false} shadow={theme.customShadows.z1} sx={{ height: '100%' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 24, verticalAlign: 'middle' }}>groups</span>
            Total Supervisors
          </Typography>
          <Typography variant="h4" sx={{ mt: 1 }}>{totalSupervisors}</Typography>
        </MainCard>
        <MainCard border={false} shadow={theme.customShadows.z1} sx={{ height: '100%' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 24, verticalAlign: 'middle' }}>groups</span>
            Total Units
          </Typography>
          <Typography variant="h4" sx={{ mt: 1 }}>{totalUnits}</Typography>
        </MainCard>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
        <MainCard border={false} shadow={theme.customShadows.z1} sx={{ height: '100%', cursor: 'pointer' }} onClick={() => setOpenUser(true)}>
          <Typography variant='h4' sx={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 32, verticalAlign: 'middle' }}>add</span>
            Add Users
          </Typography>
        </MainCard>
        <MainCard border={false} shadow={theme.customShadows.z1} sx={{ height: '100%', cursor: 'pointer' }} onClick={() => setOpenUnit(true)}>
          <Typography variant='h4' sx={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 34, verticalAlign: 'middle' }}>add</span>
            Add Units
          </Typography>
        </MainCard>
      </div>

      {/* Dialog Add Users */}
      <Dialog open={openUser} onClose={() => setOpenUser(false)}>
        <DialogTitle>Add Users</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              margin="normal"
              label="Gmail"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              margin="normal"
              label="Initial Password"
              type="password"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <TextField
              margin="normal"
              label="Role"
              select
              fullWidth
              SelectProps={{ native: true }}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Participants">Participants</option>

              <option value="Supervisors">Supervisors</option>
            </TextField>
            <TextField
              margin="normal"
              label="Unit"
              select
              fullWidth
              SelectProps={{ native: true }}
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
            >
              <option value="">Select Unit</option>
              {unitsList.map((u, i) => (
                <option key={i} value={u.name}>{u.name}</option>
              ))}
            </TextField>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                label="Internship Start"
                type="date"
                InputLabelProps={{ shrink: true }}
                fullWidth
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <TextField
                label="Internship End"
                type="date"
                InputLabelProps={{ shrink: true }}
                fullWidth
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUser(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveUser}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog Add Units */}
      <Dialog open={openUnit} onClose={() => setOpenUnit(false)}>
        <DialogTitle>Add Unit</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1, minWidth: 300 }}>
            <TextField
              margin="normal"
              label="Unit Name"
              fullWidth
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
            />
            <TextField
              margin="normal"
              label="Description"
              fullWidth
              value={unitDescription}
              onChange={(e) => setUnitDescription(e.target.value)}
            />
            <TextField
              margin="normal"
              label="Manager"
              fullWidth
              value={unitManager}
              onChange={(e) => setUnitManager(e.target.value)}
            />
            <TextField
              margin="normal"
              label="Employee"
              fullWidth
              placeholder="e.g. 12 or Staff Names"
              value={unitEmployee}
              onChange={(e) => setUnitEmployee(e.target.value)}
            />

            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Location & Radius</Typography>
            <LocationPicker
              latitude={unitLatitude ? parseFloat(unitLatitude) : null}
              longitude={unitLongitude ? parseFloat(unitLongitude) : null}
              radius={unitRadius ? parseInt(unitRadius) : 100}
              onChange={(lat, lng) => {
                setUnitLatitude(lat.toString());
                setUnitLongitude(lng.toString());
              }}
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                margin="normal"
                label="Latitude"
                fullWidth
                value={unitLatitude}
                onChange={(e) => setUnitLatitude(e.target.value)}
                helperText="Ex: -6.975556"
              />
              <TextField
                margin="normal"
                label="Longitude"
                fullWidth
                value={unitLongitude}
                onChange={(e) => setUnitLongitude(e.target.value)}
                helperText="Ex: 107.630556"
              />
            </Box>
            <TextField
              margin="normal"
              label="Radius (meters)"
              type="number"
              fullWidth
              value={unitRadius}
              onChange={(e) => setUnitRadius(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUnit(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveUnit}>Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DashboardView;
