import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppStoreProvider, useAppStore } from './context/AppStoreContext';
import { ArticleAudioProvider } from './context/ArticleAudioContext';
import { UserRole } from './types';
import { PortalLayout } from './components/portal/PortalLayout';
import { HomePage } from './pages/HomePage';
import { CommanderDetailPage } from './pages/CommanderDetailPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { CategoryPage } from './pages/CategoryPage';
import { UnitIntroPage } from './pages/UnitIntroPage';
import { SearchPage } from './pages/SearchPage';
import { ArchivePage } from './pages/ArchivePage';
import { CmsLayout } from './components/cms/CmsLayout';
import { CmsLoginPage } from './pages/cms/CmsLoginPage';
import { CmsDashboardPage } from './pages/cms/CmsDashboardPage';
import { CmsArticlesPage } from './pages/cms/CmsArticlesPage';
import { CmsNoticesPage } from './pages/cms/CmsNoticesPage';
import { CmsMediaPage } from './pages/cms/CmsMediaPage';
import { CmsMenusPage } from './pages/cms/CmsMenusPage';
import { CmsLinksPage } from './pages/cms/CmsLinksPage';
import { CmsCategoriesPage } from './pages/cms/CmsCategoriesPage';
import { CmsLeadershipPage } from './pages/cms/CmsLeadershipPage';
import { CmsHistoryPage } from './pages/cms/CmsHistoryPage';
import { CmsBannersPage } from './pages/cms/CmsBannersPage';
import { CmsUsersPage } from './pages/cms/CmsUsersPage';
import { CmsAuditLogsPage } from './pages/cms/CmsAuditLogsPage';
import { CmsSettingsPage } from './pages/cms/CmsSettingsPage';
import { CmsProfilePage } from './pages/cms/CmsProfilePage';

const SubpageContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="portal-container mx-auto px-4 py-6">{children}</div>
);

const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
};

const RoleGuard: React.FC<{
  allowed: UserRole[];
  children: React.ReactNode;
}> = ({ allowed, children }) => {
  const { currentUser } = useAppStore();
  if (!currentUser) {
    return <Navigate to="/cms/login" replace />;
  }
  if (!allowed.includes(currentUser.role)) {
    return <Navigate to="/cms" replace />;
  }
  return <>{children}</>;
};

const PortalShell: React.FC = () => {
  const { homeData } = useAppStore();

  return (
    <PortalLayout settings={homeData.settings} menus={homeData.menus}>
      <Routes>
        <Route path="/" element={<HomePage data={homeData} />} />
        <Route
          path="/kho-luu-tru"
          element={
            <SubpageContainer>
              <ArchivePage />
            </SubpageContainer>
          }
        />
        <Route
          path="/thu-truong/:slug"
          element={
            <SubpageContainer>
              <CommanderDetailPage settings={homeData.settings} />
            </SubpageContainer>
          }
        />
        <Route
          path="/bai-viet/:slug"
          element={
            <SubpageContainer>
              <ArticleDetailPage homeData={homeData} />
            </SubpageContainer>
          }
        />
        <Route
          path="/chuyen-muc/:slug"
          element={
            <SubpageContainer>
              <CategoryPage homeData={homeData} />
            </SubpageContainer>
          }
        />
        <Route
          path="/gioi-thieu"
          element={
            <SubpageContainer>
              <UnitIntroPage settings={homeData.settings} />
            </SubpageContainer>
          }
        />
        <Route
          path="/gioi-thieu/:slug"
          element={
            <SubpageContainer>
              <UnitIntroPage settings={homeData.settings} />
            </SubpageContainer>
          }
        />
        <Route
          path="/tin-tuc-su-kien"
          element={
            <SubpageContainer>
              <CategoryPage
                homeData={homeData}
                forcedTitle="Tin tức - Sự kiện"
              />
            </SubpageContainer>
          }
        />
        <Route
          path="/huan-luyen-chien-dau"
          element={
            <SubpageContainer>
              <CategoryPage
                homeData={homeData}
                forcedTitle="Huấn luyện chiến đấu"
              />
            </SubpageContainer>
          }
        />
        <Route
          path="/chuyen-doi-so"
          element={
            <SubpageContainer>
              <CategoryPage
                homeData={homeData}
                forcedTitle="Chuyển đổi số"
              />
            </SubpageContainer>
          }
        />
        <Route
          path="/tuyen-truyen"
          element={
            <SubpageContainer>
              <CategoryPage
                homeData={homeData}
                forcedTitle="Tuyên truyền"
              />
            </SubpageContainer>
          }
        />
        <Route
          path="/tuyen-truyen/:slug"
          element={
            <SubpageContainer>
              <CategoryPage homeData={homeData} />
            </SubpageContainer>
          }
        />
        <Route
          path="/tim-kiem"
          element={
            <SubpageContainer>
              <SearchPage homeData={homeData} />
            </SubpageContainer>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PortalLayout>
  );
};

export const App: React.FC = () => {
  return (
    <AppStoreProvider>
      <ArticleAudioProvider>
        <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* CMS Auth & Protected Workspace (3 Roles RBAC) */}
          <Route path="/cms/login" element={<CmsLoginPage />} />
          <Route path="/cms" element={<CmsLayout />}>
            <Route index element={<CmsDashboardPage />} />
            <Route path="articles" element={<CmsArticlesPage />} />
            <Route
              path="notices"
              element={
                <RoleGuard allowed={['admin', 'editor']}>
                  <CmsNoticesPage />
                </RoleGuard>
              }
            />
            <Route path="profile" element={<CmsProfilePage />} />
            <Route
              path="media"
              element={
                <RoleGuard allowed={['admin', 'editor']}>
                  <CmsMediaPage />
                </RoleGuard>
              }
            />
            <Route
              path="menus"
              element={
                <RoleGuard allowed={['admin']}>
                  <CmsMenusPage />
                </RoleGuard>
              }
            />
            <Route
              path="links"
              element={
                <RoleGuard allowed={['admin']}>
                  <CmsLinksPage />
                </RoleGuard>
              }
            />
            <Route
              path="categories"
              element={
                <RoleGuard allowed={['admin']}>
                  <CmsCategoriesPage />
                </RoleGuard>
              }
            />
            <Route
              path="leadership"
              element={
                <RoleGuard allowed={['admin', 'editor']}>
                  <CmsLeadershipPage />
                </RoleGuard>
              }
            />
            <Route
              path="history"
              element={
                <RoleGuard allowed={['admin', 'editor']}>
                  <CmsHistoryPage />
                </RoleGuard>
              }
            />
            <Route
              path="banners"
              element={
                <RoleGuard allowed={['admin', 'editor']}>
                  <CmsBannersPage />
                </RoleGuard>
              }
            />
            <Route
              path="users"
              element={
                <RoleGuard allowed={['admin']}>
                  <CmsUsersPage />
                </RoleGuard>
              }
            />
            <Route
              path="audit-logs"
              element={
                <RoleGuard allowed={['admin']}>
                  <CmsAuditLogsPage />
                </RoleGuard>
              }
            />
            <Route
              path="settings"
              element={
                <RoleGuard allowed={['admin', 'editor']}>
                  <CmsSettingsPage />
                </RoleGuard>
              }
            />
            <Route path="*" element={<Navigate to="/cms" replace />} />
          </Route>

          {/* Public Portal */}
          <Route path="/*" element={<PortalShell />} />
        </Routes>
      </BrowserRouter>
      </ArticleAudioProvider>
    </AppStoreProvider>
  );
};

export default App;
