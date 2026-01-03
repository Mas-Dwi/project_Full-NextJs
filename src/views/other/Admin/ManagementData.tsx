
'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

// MATERIAL - UI

import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import MainCard from 'components/MainCard';
import { TextField, Button, Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CustomBreadcrumbs from 'components/@extended/CustomBreadcrumbs';
import { Dialog, DialogTitle, DialogContent, DialogActions, Menu, MenuItem } from '@mui/material';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import dynamic from 'next/dynamic';

// Dynamic import for Leaflet component (No SSR)
const LocationPicker = dynamic(() => import('components/LocationPicker'), { ssr: false });
// ==============================|| SAMPLE PAGE ||============================== //


import { supabase } from 'lib/supabaseClient';

const ManagementDataView = () => {
  const theme = useTheme();
  const [selectedTable, setSelectedTable] = React.useState<'users' | 'units'>('users');
  const [users, setUsers] = React.useState<any[]>([]);

  const [units, setUnits] = React.useState<any[]>([]);
  const [unitsList, setUnitsList] = React.useState<any[]>([]);

  // Filter States
  const [userSearch, setUserSearch] = React.useState('');
  const [userRoleFilter, setUserRoleFilter] = React.useState('all');
  const [userDateFilter, setUserDateFilter] = React.useState('');

  /* Pagination States */
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);

  /* Export States */
  const [exportAnchorEl, setExportAnchorEl] = React.useState<null | HTMLElement>(null);
  const [globalDateFilter, setGlobalDateFilter] = React.useState('');

  const [unitSearch, setUnitSearch] = React.useState('');
  const [unitDateFilter, setUnitDateFilter] = React.useState('');

  // Dialog States
  const [openUpdateUser, setOpenUpdateUser] = React.useState(false);
  const [openViewUser, setOpenViewUser] = React.useState(false);
  const [openUpdateUnit, setOpenUpdateUnit] = React.useState(false);
  const [openViewUnit, setOpenViewUnit] = React.useState(false);

  // Selected Data
  const [selectedId, setSelectedId] = React.useState<number | null>(null);

  // User Form State
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState('Participants');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');
  const [selectedUnitName, setSelectedUnitName] = React.useState('');

  // Unit Form State
  const [unitName, setUnitName] = React.useState('');
  const [unitDescription, setUnitDescription] = React.useState('');
  const [unitManager, setUnitManager] = React.useState('');
  const [unitEmployee, setUnitEmployee] = React.useState('');
  const [unitLatitude, setUnitLatitude] = React.useState('');
  const [unitLongitude, setUnitLongitude] = React.useState('');
  const [unitRadius, setUnitRadius] = React.useState('100');

  React.useEffect(() => {
    const fetchData = async () => {
      // Fetch Users
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .order('id', { ascending: true });
      if (usersError) console.error('Error fetching users:', usersError);
      else setUsers(usersData || []);

      // Fetch Units
      const { data: unitsData, error: unitsError } = await supabase
        .from('units')
        .select('*')
        .order('id', { ascending: true });
      if (unitsError) console.error('Error fetching units:', unitsError);
      else {
        setUnits(unitsData || []);
        setUnitsList(unitsData || []); // Populate dropdown list too
      }
    };
    fetchData();
  }, []);

  // --- HANDLERS FOR USER ---
  const handleOpenUpdateUser = (user: any) => {
    setSelectedId(user.id);
    setEmail(user.email || '');
    setPassword(user.password || '');
    setRole(user.role || 'Participants');
    setStartDate(user.internship_start || '');
    setEndDate(user.internship_end || '');
    setSelectedUnitName(user.unit || '');
    setOpenUpdateUser(true);
  };

  const handleOpenViewUser = (user: any) => {
    setSelectedId(user.id);
    setEmail(user.email || '');
    setPassword(user.password || '');
    setRole(user.role || 'Participants');
    setStartDate(user.internship_start || '');
    setEndDate(user.internship_end || '');
    setSelectedUnitName(user.unit || '');
    setOpenViewUser(true);
  };

  const handleUpdateUser = async () => {
    if (!selectedId) return;
    const { error } = await supabase.from('users').update({
      email,
      password,
      role,
      internship_start: startDate || null,
      internship_end: endDate || null,
      unit: selectedUnitName || null
    }).eq('id', selectedId);

    if (error) alert('Error updating user: ' + error.message);
    else {
      alert('User updated successfully');
      window.location.reload();
    }
  };

  // --- HANDLERS FOR UNIT ---
  const handleOpenUpdateUnit = (unit: any) => {
    setSelectedId(unit.id);
    setUnitName(unit.name || '');
    setUnitDescription(unit.description || '');
    setUnitManager(unit.manager || '');
    setUnitEmployee(unit.employee || '');
    setUnitLatitude(unit.latitude || '');
    setUnitLongitude(unit.longitude || '');
    setUnitRadius(unit.radius || '100');
    setOpenUpdateUnit(true);
  };

  const handleOpenViewUnit = (unit: any) => {
    setSelectedId(unit.id);
    setUnitName(unit.name || '');
    setUnitDescription(unit.description || '');
    setUnitManager(unit.manager || '');
    setUnitEmployee(unit.employee || '');
    setUnitLatitude(unit.latitude || '');
    setUnitLongitude(unit.longitude || '');
    setUnitRadius(unit.radius || '100');
    setOpenViewUnit(true);
  };

  const handleUpdateUnit = async () => {
    if (!selectedId) return;
    const { error } = await supabase.from('units').update({
      name: unitName,
      description: unitDescription,
      manager: unitManager,
      employee: unitEmployee,
      latitude: unitLatitude ? parseFloat(unitLatitude) : null,
      longitude: unitLongitude ? parseFloat(unitLongitude) : null,
      radius: unitRadius ? parseInt(unitRadius) : 100
    }).eq('id', selectedId);

    if (error) alert('Error updating unit: ' + error.message);
    else {
      alert('Unit updated successfully');
      window.location.reload();
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (confirm('Are you sure you want to delete this user?')) {
      const { error } = await supabase.from('users').delete().eq('id', id);
      if (error) alert('Error deleting user: ' + error.message);
      else {
        alert('User deleted successfully');
        // Refresh data manually for now
        window.location.reload();
      }
    }
  };

  const handleDeleteUnit = async (id: number) => {
    if (confirm('Are you sure you want to delete this unit?')) {
      const { error } = await supabase.from('units').delete().eq('id', id);
      if (error) alert('Error deleting unit: ' + error.message);
      else {
        alert('Unit deleted successfully');
        window.location.reload();
      }
    }
  };

  // --- PAGINATION HANDLERS ---
  const handleChangePage = (newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // --- EXPORT HANDLERS ---
  const handleExportClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget);
  };

  const handleExportClose = () => {
    setExportAnchorEl(null);
  };

  const getDataForExport = () => {
    // Determine which data to export based on selected table
    // Apply Global Date Filter if set
    let dataToExport = selectedTable === 'users' ? users : units;

    if (globalDateFilter) {
      dataToExport = dataToExport.filter(item => {
        const itemDate = item.created_at ? new Date(item.created_at).toISOString().split('T')[0] : '';
        return itemDate === globalDateFilter;
      });
    }
    return dataToExport;
  };

  const exportExcel = () => {
    const data = getDataForExport();
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `${selectedTable}_export_${new Date().toISOString().split('T')[0]}.xlsx`);
    handleExportClose();
  };

  const exportPDF = () => {
    const data = getDataForExport();
    const doc = new jsPDF();
    doc.text(`${selectedTable.toUpperCase()} DATA REPORT`, 14, 15);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 22);

    // Prepare table columns and rows dynamically
    const tableColumn = selectedTable === 'users'
      ? ["ID", "Email", "Role", "Unit", "Date"]
      : ["ID", "Name", "Description", "Manager", "Employee", "Date"];

    const tableRows = data.map(item => {
      if (selectedTable === 'users') {
        return [item.id, item.email, item.role, item.unit, new Date(item.created_at).toLocaleDateString()];
      } else {
        return [item.id, item.name, item.description, item.manager, item.employee, new Date(item.created_at).toLocaleDateString()];
      }
    });

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });

    doc.save(`${selectedTable}_report.pdf`);
    handleExportClose();
  };

  const exportWord = () => {
    // Simple Hack for Word: Export HTML content as .doc
    const data = getDataForExport();
    let html = `<html><body><h2>${selectedTable.toUpperCase()} Data</h2><table border="1" style="border-collapse: collapse; width: 100%;"><tr>`;

    // Headers
    const headers = selectedTable === 'users' ? ["ID", "Email", "Role"] : ["Name", "Description"];
    headers.forEach(h => html += `<th style="padding: 8px; background: #eee;">${h}</th>`);
    html += "</tr>";

    // Rows
    data.forEach(item => {
      html += "<tr>";
      const vals = selectedTable === 'users' ? [item.id, item.email, item.role] : [item.name, item.description];
      vals.forEach(v => html += `<td style="padding: 8px;">${v || '-'}</td>`);
      html += "</tr>";
    });
    html += "</table></body></html>";

    const blob = new Blob(['\ufeff', html], {
      type: 'application/msword'
    });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `${selectedTable}_export.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    handleExportClose();
  };

  // Filter Logic for Users
  const filteredUsers = users.filter(user => {
    const matchSearch = user.email?.toLowerCase().includes(userSearch.toLowerCase());
    const matchRole = userRoleFilter === 'all' || user.role === userRoleFilter;

    // Date filter: Check created_at (or internship_start if preferred)
    // Assuming assuming filtering by creation date for "Date" input
    let matchDate = true;
    if (userDateFilter) {
      // Convert timestamps to YYYY-MM-DD for comparison
      const userDate = user.created_at ? new Date(user.created_at).toISOString().split('T')[0] : '';
      matchDate = userDate === userDateFilter;
    }

    return matchSearch && matchRole && matchDate;
  });

  // Table Users
  const UsersTable = (
    <MainCard border={false} shadow={theme.customShadows.z1} sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography variant="h5" sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 28, verticalAlign: 'middle' }}>groups</span>
          User Management
        </Typography>
        <TextField
          label="Date"
          type="date"
          size="small"
          InputLabelProps={{ shrink: true }}
          sx={{ minWidth: 140 }}
          value={userDateFilter}
          onChange={(e) => setUserDateFilter(e.target.value)}
        />
        <TextField
          select
          label="Role"
          size="small"
          value={userRoleFilter}
          onChange={(e) => setUserRoleFilter(e.target.value)}
          SelectProps={{ native: true }}
          sx={{ minWidth: 140 }}
        >
          <option value="all">All Roles</option>
          <option value="Participants">Participants</option>
          <option value="Supervisors">Supervisors</option>
        </TextField>
        <TextField
          size="small"
          placeholder="Search user..."
          sx={{ minWidth: 200 }}
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
        />
      </Box>
      <Box sx={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f5f5f5' }}>
              <th style={{ padding: 8, textAlign: 'left' }}>ID</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Name</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Roles</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Units</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Status</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((user, index) => (
                <tr key={user.id}>
                  {/* Correct Index for Pagination: (page * rowsPerPage) + index + 1 */}
                  <td style={{ padding: 8 }}>{(page * rowsPerPage) + index + 1}</td>
                  <td style={{ padding: 8 }}>{user.email || 'No Email'}</td>
                  <td style={{ padding: 8 }}>{user.role}</td>
                  <td style={{ padding: 8 }}>{user.unit || '-'}</td>
                  <td style={{ padding: 8 }}>{'Active'}</td>
                  <td style={{ padding: 8 }}>
                    <Button size="small" variant="outlined" sx={{ mr: 1 }} startIcon={<span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit</span>} onClick={() => handleOpenUpdateUser(user)}>
                      Update
                    </Button>
                    <Button size="small" variant="outlined" sx={{ mr: 1 }} startIcon={<span className="material-symbols-outlined" style={{ fontSize: 18 }}>visibility</span>} onClick={() => handleOpenViewUser(user)}>
                      Lihat
                    </Button>
                    <Button size="small" color="error" variant="outlined" startIcon={<span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>} onClick={() => handleDeleteUser(user.id)}>
                      Hapus
                    </Button>
                  </td>
                </tr>
              ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 20 }}>No Users Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mt: 2 }}>
        <Typography variant="body2" sx={{ mr: 1 }}>Rows per page:</Typography>
        <TextField
          select
          size="small"
          value={rowsPerPage}
          onChange={handleChangeRowsPerPage}
          SelectProps={{ native: true }}
          sx={{ width: 80 }}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={25}>25</option>
        </TextField>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => handleChangePage(page - 1)}
            disabled={page === 0}
          >
            &#8592;
          </Button>
          <Typography variant="body2">
            {page * rowsPerPage + 1}-{Math.min((page + 1) * rowsPerPage, filteredUsers.length)} of {filteredUsers.length}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() => handleChangePage(page + 1)}
            disabled={page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1}
          >
            &#8594;
          </Button>
        </Box>
      </Box>
    </MainCard>
  );

  // Filter Logic for Units
  const filteredUnits = units.filter(unit => {
    const matchSearch = unit.name?.toLowerCase().includes(unitSearch.toLowerCase());

    // Date filter
    let matchDate = true;
    if (unitDateFilter) {
      const unitDate = unit.created_at ? new Date(unit.created_at).toISOString().split('T')[0] : '';
      matchDate = unitDate === unitDateFilter;
    }

    // Role filter - currently pass-through as Units don't have roles, 
    // but binding state fixes the UI issue requested.
    const matchRole = true;

    return matchSearch && matchDate && matchRole;
  });

  // Table Units
  const UnitsTable = (
    <MainCard border={false} shadow={theme.customShadows.z1} sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography variant="h5" sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 28, verticalAlign: 'middle' }}>apartment</span>
          Units Management
        </Typography>
        <TextField
          label="Date"
          type="date"
          size="small"
          InputLabelProps={{ shrink: true }}
          sx={{ minWidth: 140 }}
          value={unitDateFilter}
          onChange={(e) => setUnitDateFilter(e.target.value)}
        />
        <TextField
          size="small"
          placeholder="Search unit..."
          sx={{ minWidth: 200 }}
          value={unitSearch}
          onChange={(e) => setUnitSearch(e.target.value)}
        />
      </Box>
      <Box sx={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f5f5f5' }}>
              <th style={{ padding: 8, textAlign: 'left' }}>Info Units</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Department</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Manager</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Employee</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Status</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Created</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUnits
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((unit, index) => (
                <tr key={unit.id}>
                  <td style={{ padding: 8 }}>{unit.name}</td>
                  <td style={{ padding: 8 }}>{unit.description}</td>
                  <td style={{ padding: 8 }}>{unit.manager || '-'}</td>
                  <td style={{ padding: 8 }}>{unit.employee || '-'}</td>
                  <td style={{ padding: 8 }}>{'Active'}</td>
                  <td style={{ padding: 8 }}>{unit.created_at ? new Date(unit.created_at).toLocaleDateString() : '-'}</td>
                  <td style={{ padding: 8 }}>
                    <Button size="small" variant="outlined" sx={{ mr: 1 }} startIcon={<span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit</span>} onClick={() => handleOpenUpdateUnit(unit)}>
                      Update
                    </Button>
                    <Button size="small" variant="outlined" sx={{ mr: 1 }} startIcon={<span className="material-symbols-outlined" style={{ fontSize: 18 }}>visibility</span>} onClick={() => handleOpenViewUnit(unit)}>
                      Lihat
                    </Button>
                    <Button size="small" color="error" variant="outlined" startIcon={<span className="material-symbols-outlined" style={{ fontSize: 18 }}>delete</span>} onClick={() => handleDeleteUnit(unit.id)}>
                      Hapus
                    </Button>
                  </td>
                </tr>
              ))}
            {filteredUnits.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 20 }}>No Units Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mt: 2 }}>
        <Typography variant="body2" sx={{ mr: 1 }}>Rows per page:</Typography>
        <TextField
          select
          size="small"
          value={rowsPerPage}
          onChange={handleChangeRowsPerPage}
          SelectProps={{ native: true }}
          sx={{ width: 80 }}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={25}>25</option>
        </TextField>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => handleChangePage(page - 1)}
            disabled={page === 0}
          >
            &#8592;
          </Button>
          <Typography variant="body2">
            {page * rowsPerPage + 1}-{Math.min((page + 1) * rowsPerPage, filteredUnits.length)} of {filteredUnits.length}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() => handleChangePage(page + 1)}
            disabled={page >= Math.ceil(filteredUnits.length / rowsPerPage) - 1}
          >
            &#8594;
          </Button>
        </Box>
      </Box>
    </MainCard>
  );

  return (
    <>
      <MainCard border={false} shadow={theme.customShadows.z1} sx={{ mb: 3, p: 0 }}>
        <CustomBreadcrumbs
          items={['Dashboard', 'Report']}
          showDate
          showExport
          onDateChange={(date) => setGlobalDateFilter(date)}
          onExport={handleExportClick as any}
        />
        <Menu
          anchorEl={exportAnchorEl}
          open={Boolean(exportAnchorEl)}
          onClose={handleExportClose}
        >
          <MenuItem onClick={exportExcel}>Export Excel (.xlsx)</MenuItem>
          <MenuItem onClick={exportPDF}>Export PDF</MenuItem>
          <MenuItem onClick={exportWord}>Export Word (.doc)</MenuItem>
        </Menu>
      </MainCard>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))', gap: '24px', marginBottom: 24 }}>
        <MainCard
          border={selectedTable === 'users' ? '2px solid #B53D3D' : false}
          shadow={theme.customShadows.z1}
          sx={{ height: '100%', cursor: 'pointer', background: selectedTable === 'users' ? '#f3eaaeb' : undefined }}
          onClick={() => setSelectedTable('users')}
        >
          <Typography variant='h3' sx={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 32, verticalAlign: 'middle' }}>groups</span>
            Users
          </Typography>
        </MainCard>
        <MainCard
          border={selectedTable === 'units' ? '2px solid #B53D3D' : false}
          shadow={theme.customShadows.z1}
          sx={{ height: '100%', cursor: 'pointer', background: selectedTable === 'units' ? '#f3eaaeb' : undefined }}
          onClick={() => setSelectedTable('units')}
        >
          <Typography variant='h3' sx={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 32, verticalAlign: 'middle' }}>apartment</span>
            Unit
          </Typography>
        </MainCard>
      </div>
      {selectedTable === 'users' ? UsersTable : UnitsTable}

      {/* DIALOG UPDATE USER */}
      <Dialog open={openUpdateUser} onClose={() => setOpenUpdateUser(false)}>
        <DialogTitle>Update User</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label="Gmail" fullWidth value={email} onChange={(e) => setEmail(e.target.value)} />
            <TextField label="Password" type="password" fullWidth value={password} onChange={(e) => setPassword(e.target.value)} />
            <TextField label="Role" select fullWidth SelectProps={{ native: true }} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="Participants">Participants</option>
              <option value="Supervisors">Supervisors</option>
            </TextField>
            <TextField label="Unit" select fullWidth SelectProps={{ native: true }} value={selectedUnitName} onChange={(e) => setSelectedUnitName(e.target.value)}>
              <option value="">Select Unit</option>
              {unitsList.map((u, i) => <option key={i} value={u.name}>{u.name}</option>)}
            </TextField>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Internship Start" type="date" InputLabelProps={{ shrink: true }} fullWidth value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              <TextField label="Internship End" type="date" InputLabelProps={{ shrink: true }} fullWidth value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUpdateUser(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateUser}>Update</Button>
        </DialogActions>
      </Dialog>

      {/* DIALOG VIEW USER */}
      <Dialog open={openViewUser} onClose={() => setOpenViewUser(false)}>
        <DialogTitle>View User</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label="Gmail" fullWidth value={email} InputProps={{ readOnly: true }} />
            <TextField label="Role" fullWidth value={role} InputProps={{ readOnly: true }} />
            <TextField label="Unit" fullWidth value={selectedUnitName} InputProps={{ readOnly: true }} />
            <TextField label="Internship Start" fullWidth value={startDate} InputProps={{ readOnly: true }} />
            <TextField label="Internship End" fullWidth value={endDate} InputProps={{ readOnly: true }} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewUser(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* DIALOG UPDATE UNIT */}
      <Dialog open={openUpdateUnit} onClose={() => setOpenUpdateUnit(false)}>
        <DialogTitle>Update Unit</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label="Unit Name" fullWidth value={unitName} onChange={(e) => setUnitName(e.target.value)} />
            <TextField label="Description" fullWidth value={unitDescription} onChange={(e) => setUnitDescription(e.target.value)} />
            <TextField label="Manager" fullWidth value={unitManager} onChange={(e) => setUnitManager(e.target.value)} />
            <TextField label="Employee" fullWidth value={unitEmployee} onChange={(e) => setUnitEmployee(e.target.value)} />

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
              <TextField label="Latitude" fullWidth value={unitLatitude} onChange={(e) => setUnitLatitude(e.target.value)} />
              <TextField label="Longitude" fullWidth value={unitLongitude} onChange={(e) => setUnitLongitude(e.target.value)} />
            </Box>
            <TextField label="Radius" type="number" fullWidth value={unitRadius} onChange={(e) => setUnitRadius(e.target.value)} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUpdateUnit(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateUnit}>Update</Button>
        </DialogActions>
      </Dialog>

      {/* DIALOG VIEW UNIT */}
      <Dialog open={openViewUnit} onClose={() => setOpenViewUnit(false)}>
        <DialogTitle>View Unit</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField label="Unit Name" fullWidth value={unitName} InputProps={{ readOnly: true }} />
            <TextField label="Description" fullWidth value={unitDescription} InputProps={{ readOnly: true }} />
            <TextField label="Manager" fullWidth value={unitManager} InputProps={{ readOnly: true }} />
            <TextField label="Employee" fullWidth value={unitEmployee} InputProps={{ readOnly: true }} />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Latitude" fullWidth value={unitLatitude} InputProps={{ readOnly: true }} />
              <TextField label="Longitude" fullWidth value={unitLongitude} InputProps={{ readOnly: true }} />
            </Box>
            <TextField label="Radius" fullWidth value={unitRadius} InputProps={{ readOnly: true }} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewUnit(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ManagementDataView;
