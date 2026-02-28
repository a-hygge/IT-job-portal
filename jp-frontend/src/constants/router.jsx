import { Navigate } from "react-router-dom";
import AuthLayout from "src/layouts/auth";
import LandingLayout from "src/layouts/landing";
import Forbidden from "src/pages/fallback/Forbidden";
import NotFound from "src/pages/fallback/NotFound";
import {
  AdminCompanyDetail,
  AdminCreateCompany,
  AdminDashboard,
  AdminLogin,
  AdminManageCompany,
  AdminManageUsers,
  AdminUserDetail,
  ChangePassword,
  CompanyAdminDashboard,
  CompanyCreateHR,
  CompanyManageHRs,
  CompanyManageRecruitments,
  CompanyRecruitmentApplicationDetail,
  CompanyRecruitmentApplications,
  CompanyRecruitmentCreate,
  CompanyRecruitmentDetail,
  LandingPage,
  Login,
  MainCompanyDetail,
  MainDashboard,
  MainRecruitmentDetail,
  MainRecruitments,
  Register,
  MainCompanies,
  MainSuggestJobList,
  InterviewPreparation,
} from "src/constants/imports";
import ROUTES from "src/constants/routes";
import MainLayout from "src/layouts/main";

const authRoutes = {
  path: ROUTES.auth,
  element: <AuthLayout />,
  children: [
    { path: ROUTES.login, element: <Login /> },
    { path: ROUTES.register, element: <Register /> },
  ],
};

const adminAuthRoutes = {
  path: "admin/auth",
  element: <AuthLayout />,
  children: [{ path: "login", element: <AdminLogin /> }],
};

// Landing page as home route
const landingRoute = {
  path: ROUTES.dashboard,
  element: <LandingLayout />,
  children: [
    {
      index: true,
      element: <LandingPage />,
    },
  ],
};

// Main routes with flatter structure (no /app prefix)
const mainRoutes = [
  {
    path: "/dashboard",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <MainDashboard />,
      },
    ],
  },
  {
    path: "/companies",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <MainCompanies />,
      },
      {
        path: ":companyId",
        element: <MainCompanyDetail />,
      },
    ],
  },
  {
    path: "/recruitments",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <MainRecruitments />,
      },
      {
        path: ":recruitmentId",
        element: <MainRecruitmentDetail />,
      },
    ],
  },
  {
    path: "/suggest-jobs",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <MainSuggestJobList />,
      },
    ],
  },
  {
    path: "/interview-preparation",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <InterviewPreparation />,
      },
    ],
  },
  {
    path: "/settings",
    element: <MainLayout />,
    children: [
      {
        path: "change-password",
        element: <ChangePassword />,
      },
    ],
  },
];

const companyAdminRoutes = {
  path: ROUTES.companyAdmin,
  element: <MainLayout />,
  children: [
    {
      index: true,
      element: <CompanyAdminDashboard />,
    },
    {
      path: ROUTES.companyManageRecruitments,
      children: [
        {
          index: true,
          element: <CompanyManageRecruitments />,
        },
        {
          path: ROUTES.companyRecruitmentCreate,
          element: <CompanyRecruitmentCreate />,
        },
        {
          path: ROUTES.companyRecruitmentDetail,
          children: [
            {
              index: true,
              element: <CompanyRecruitmentDetail />,
            },
            {
              path: ROUTES.companyRecruitmentApplications,
              children: [
                {
                  index: true,
                  element: <CompanyRecruitmentApplications />,
                },
                {
                  path: ROUTES.companyRecruitmentApplicationDetail,
                  element: <CompanyRecruitmentApplicationDetail />,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      path: ROUTES.companyManageHRs,
      children: [
        {
          index: true,
          element: <CompanyManageHRs />,
        },
        {
          path: ROUTES.companyCreateHR,
          element: <CompanyCreateHR />,
        },
      ],
    },
  ],
};

const adminRoutes = {
  path: ROUTES.admin,
  element: <MainLayout />,
  children: [
    {
      index: true,
      element: <AdminDashboard />,
    },
    {
      path: ROUTES.adminManageCompanies,
      children: [
        {
          index: true,
          element: <AdminManageCompany />,
        },
        {
          path: ROUTES.adminCreateCompany,
          element: <AdminCreateCompany />,
        },
        {
          path: ROUTES.adminCompanyDetail,
          element: <AdminCompanyDetail />,
        },
      ],
    },
    {
      path: ROUTES.adminManageUsers,
      children: [
        {
          index: true,
          element: <AdminManageUsers />,
        },
        {
          path: ROUTES.adminUserDetail,
          element: <AdminUserDetail />,
        },
      ],
    },
  ],
};

export default [
  landingRoute,
  ...mainRoutes, // Spread the array of main routes
  authRoutes,
  adminAuthRoutes,
  companyAdminRoutes,
  adminRoutes,
  {
    path: ROUTES.dashboard,
    element: <MainLayout />,
    children: [
      { path: ROUTES.notFound, element: <NotFound /> },
      { path: ROUTES.forbidden, element: <Forbidden /> },
      { path: "*", element: <Navigate to={ROUTES.notFound} replace /> },
    ],
  },
  { path: "*", element: <Navigate to={ROUTES.notFound} replace /> },
];
