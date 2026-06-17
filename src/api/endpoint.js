export const API = {
projectsPublicList: "/api/projects",
projectsPublicGet: (id) => `/api/projects/${id}`,

projectsAdminList: "/api/projects/admin/projects", // optional, if not exists fallback will handle
projectsAdminCreate: "/api/projects/admin/projects",
projectsAdminGet: (id) => `/api/projects/admin/projects/${id}`, // optional, fallback will handle
projectsAdminUpdate: (id) => `/api/projects/admin/projects/${id}`,

projectsAddMedia: (id) => `/api/projects/admin/projects/${id}/media`,
projectsReorderMedia: (id) => `/api/projects/admin/projects/${id}/media/reorder`,
projectsSetFeatured: (id) => `/api/projects/admin/projects/${id}/featured`,
projectsDelete: (id) => `/api/projects/admin/projects/${id}`,
projectsDeleteMedia: (id, imageId) => `/api/projects/admin/projects/${id}/media/${imageId}`,

dashboardStats: "/api/dashboard/stats",



  // =========================
  // SERVICES (backend: /api/services)
  // =========================

  // Public
  servicesPublicList: "/api/services",              // GET  /api/services
  servicesPublicGet: (id) => `/api/services/${id}`, // GET  /api/services/:id

  // Admin
  servicesAdminCreate: "/api/services",             // POST  (SUPER_ADMIN) multipart banner
  servicesAdminUpdate: (id) => `/api/services/${id}`, // PATCH (SUPER_ADMIN, EDITOR) multipart banner
  servicesAdminDelete: (id) => `/api/services/${id}`, // DELETE (SUPER_ADMIN)

  // NOTE: "servicesAdminList" and "servicesAdminGet" are SAME as public routes
  servicesAdminList: "/api/services",              
  servicesAdminGet: (id) => `/api/services/${id}`, 


  // =========================
  // BLOG (backend: /api/blog)
  // =========================

  // Public
  blogPublicList: "/api/blog",                    // GET /api/blog
  blogPublicGetBySlug: (slug) => `/api/blog/${slug}`, // GET /api/blog/:slug

  // Admin (NO admin list/get endpoints exist in your backend snippet)
  blogAdminCreate: "/api/blog/admin",             // POST /api/blog/admin
  blogAdminUpdate: (id) => `/api/blog/admin/${id}`, // PUT  /api/blog/admin/:id
  blogAdminDelete: (id) => `/api/blog/admin/${id}`, // DELETE /api/blog/admin/:id


   // SEO
  seoGet: "/api/seo",            // GET /api/seo?entityType=...&entityKey=...
  seoUpsert: "/api/seo/admin",   // POST (admin)

  // Careers
  careersJobsPublic: "/api/careers/jobs",                 // GET
  careersApply: "/api/careers/apply",                     // POST multipart (public)

  careersAdminCreateJob: "/api/careers/admin/jobs",       // POST (admin)
  careersAdminUpdateJob: (id) => `/api/careers/admin/jobs/${id}`, // PUT
  careersAdminDeleteJob: (id) => `/api/careers/admin/jobs/${id}`, // DELETE

  careersAdminApplications: "/api/careers/admin/applications", // GET (admin)
  careersAdminDeleteApplication: (id) => `/api/careers/admin/applications/${id}`,
  // Users (SUPER_ADMIN only)
  usersBase: "/api/users",                 // GET, POST
  userRole: (id) => `/api/users/${id}/role`, // PATCH
  userDelete: (id) => `/api/users/${id}`,    // DELETE

  // Leads
  leadsPublicCreate: "/api/leads",          // POST
  leadsAdminList: "/api/leads/admin",       // GET
  leadsAdminExport: "/api/leads/admin/export", // GET (CSV)
  leadsAdminDelete: (id) => `/api/leads/admin/${id}`,
};
