import React from 'react';
import {
  createBrowserRouter,
  redirect,
  useNavigate,
  type RouteObject,
} from 'react-router-dom';
import App from '../App';
import { AboutScreen } from '../components/AboutScreen';
import { CertificationsScreen } from '../components/CertificationsScreen';
import { ProjectsScreen } from '../components/ProjectsScreen';
import { WriteupsScreen } from '../components/WriteupsScreen';
import { Home } from '../screens/Home';
import { NotFoundScreen } from '../screens/NotFound';
import { ProjectDetailRoute, WriteupDetailRoute } from '../screens/detailRoutes';
import { projectDetailPath, writeupDetailPath, writeupsFilterPath } from '../lib/paths';

const WriteupsRoute: React.FC = () => {
  const navigate = useNavigate();
  return (
    <WriteupsScreen
      onSelectWriteup={(writeup) =>
        navigate(
          writeup.platformId
            ? writeupDetailPath(writeup.platformId, writeup.id)
            : '/writeups'
        )
      }
    />
  );
};

const ProjectsRoute: React.FC = () => {
  const navigate = useNavigate();
  return (
    <ProjectsScreen onSelectProject={(project) => navigate(projectDetailPath(project.id))} />
  );
};

export const ROUTES: RouteObject[] = [
  {
    id: 'root',
    path: '/',
    element: <App />,
    children: [
      { id: 'home', index: true, element: <Home /> },
      {
        id: 'redirect-directory',
        path: 'directory',
        element: null,
        loader: () => redirect('/writeups'),
      },
      {
        id: 'redirect-machines',
        path: 'machines/:platformId',
        element: null,
        loader: ({ params }) => redirect(writeupsFilterPath(params.platformId ?? '')),
      },
      { id: 'writeups', path: 'writeups', element: <WriteupsRoute /> },
      { id: 'writeup', path: 'writeups/:platformId/:slug', element: <WriteupDetailRoute /> },
      { id: 'projects', path: 'projects', element: <ProjectsRoute /> },
      { id: 'project', path: 'projects/:slug', element: <ProjectDetailRoute /> },
      { id: 'certifications', path: 'certifications', element: <CertificationsScreen /> },
      { id: 'about', path: 'about', element: <AboutScreen /> },
      { id: 'not-found', path: '*', element: <NotFoundScreen /> },
    ],
  },
];

export const createAppRouter = (): ReturnType<typeof createBrowserRouter> =>
  createBrowserRouter(ROUTES);
