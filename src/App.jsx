import React from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import AdminLayout from "./layout/AdminLayout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import BannerEdit from "./pages/banners/BannerEdit";
import LeadsList from "./pages/leads/LeadsList";
import UsersList from "./pages/users/UsersList";
import ProjectsList from "./pages/projects/ProjectsList";
import ProjectEdit from "./pages/projects/ProjectEdit";
import ServicesList from "./pages/services/ServicesList";
import ServiceEdit from "./pages/services/ServiceEdit";
import BlogList from "./pages/blog/BlogList";
import BlogEdit from "./pages/blog/BlogEdit";
import CareersJobs from "./pages/careers/CareersJobs";
import CareersApplications from "./pages/careers/CareersApplications";
import SeoEditor from "./pages/seo/SeoEditor";


export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="banners" element={<BannerEdit />} />
        <Route path="leads" element={<LeadsList />} />
        <Route path="users" element={<UsersList />} />
        <Route path="projects" element={<ProjectsList />} />
<Route path="projects/new" element={<ProjectEdit mode="create" />} />
<Route path="projects/:id" element={<ProjectEdit mode="edit" />} />
<Route path="services" element={<ServicesList />} />
<Route path="services/new" element={<ServiceEdit mode="create" />} />
<Route path="services/:id" element={<ServiceEdit mode="edit" />} />

<Route path="/blog" element={<BlogList />} />
<Route path="/blog/new" element={<BlogEdit mode="new" />} />
<Route path="/blog/:slug" element={<BlogEdit mode="edit" />} />
<Route path="careers/jobs" element={<CareersJobs />} />
<Route path="careers/applications" element={<CareersApplications />} />
<Route path="seo" element={<SeoEditor />} />

      </Route>
    </Routes>
  );
}
