import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { HomeData } from './types';
import { MOCK_HOME_DATA } from './data/mockData';
import { portalApi } from './api';
import { PortalLayout } from './components/portal/PortalLayout';
import { HomePage } from './pages/HomePage';
import { CommanderDetailPage } from './pages/CommanderDetailPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { CategoryPage } from './pages/CategoryPage';
import { UnitIntroPage } from './pages/UnitIntroPage';
import { SearchPage } from './pages/SearchPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

const SubpageContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="max-w-[1180px] mx-auto px-4 py-6">{children}</div>
);

const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
};

export const App: React.FC = () => {
  const [homeData, setHomeData] = useState<HomeData>(MOCK_HOME_DATA);

  useEffect(() => {
    let active = true;
    portalApi
      .getHomeData()
      .then((data) => {
        if (active) setHomeData(data);
      })
      .catch(() => {
        // Fallback safely to mock data during offline UI preview
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <PortalLayout settings={homeData.settings} menus={homeData.menus}>
        <Routes>
          <Route path="/" element={<HomePage data={homeData} />} />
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
            path="/tim-kiem"
            element={
              <SubpageContainer>
                <SearchPage homeData={homeData} />
              </SubpageContainer>
            }
          />
          <Route
            path="/cms/*"
            element={
              <SubpageContainer>
                <PlaceholderPage
                  sectionTitle="Hệ thống quản trị nội dung (CMS)"
                  phaseNote="Trang đăng nhập CMS và phân quyền 3 vai trò (Admin, Biên tập viên, Cộng tác viên) sẽ được hoàn thiện trong FE Phase 3."
                />
              </SubpageContainer>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PortalLayout>
    </BrowserRouter>
  );
};

export default App;
