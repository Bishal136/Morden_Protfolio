import React from 'react';
import { Routes, Route } from 'react-router-dom';

import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedRoute from '../components/layout/ProtectedRoute';

import Home from '../pages/Home';
import Projects from '../pages/Projects';
import ProjectDetails from '../pages/ProjectDetails';
import Contact from '../pages/Contact';
import NotFound from '../pages/NotFound';

import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageProjects from '../pages/admin/ManageProjects';
import ProjectEditor from '../pages/admin/ProjectEditor';
import ManageProfile from '../pages/admin/ManageProfile';
import ManageComments from '../pages/admin/ManageComments';
import ManageMessages from '../pages/admin/ManageMessages';

export const AppRouter = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<ProjectDetails />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin Authentication */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Protected Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="projects" element={<ManageProjects />} />
        <Route path="projects/new" element={<ProjectEditor />} />
        <Route path="projects/:id/edit" element={<ProjectEditor />} />
        <Route path="profile" element={<ManageProfile />} />
        <Route path="links" element={<ManageProfile />} />
        <Route path="comments" element={<ManageComments />} />
        <Route path="messages" element={<ManageMessages />} />
      </Route>
    </Routes>
  );
};

export default AppRouter;
