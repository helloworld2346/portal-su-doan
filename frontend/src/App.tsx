import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomeData } from './types';
import { MOCK_HOME_DATA } from './data/mockData';
import { portalApi } from './api';
import { PortalLayout } from './components/portal/PortalLayout';
import { HomePage } from './pages/HomePage';
import { CommanderDetailPage } from './pages/CommanderDetailPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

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
      <PortalLayout settings={homeData.settings} menus={homeData.menus}>
        <Routes>
          <Route path="/" element={<HomePage data={homeData} />} />
          <Route
            path="/thu-truong/:slug"
            element={<CommanderDetailPage settings={homeData.settings} />}
          />
          <Route
            path="/bai-viet/:slug"
            element={
              <PlaceholderPage
                sectionTitle="Trang chi tiết bài viết"
                phaseNote="Giao diện chi tiết bài viết (nội dung đầy đủ, tác giả, lượt xem, bài viết liên quan) sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/chuyen-muc/:slug"
            element={
              <PlaceholderPage
                sectionTitle="Trang danh sách chuyên mục"
                phaseNote="Giao diện danh sách bài viết theo chuyên mục kèm phân trang sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/gioi-thieu"
            element={
              <PlaceholderPage
                sectionTitle="Giới thiệu Sư đoàn 5"
                phaseNote="Trang giới thiệu tổng quan và lịch sử các đơn vị sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/gioi-thieu/:slug"
            element={
              <PlaceholderPage
                sectionTitle="Trang giới thiệu đơn vị"
                phaseNote="Nội dung giới thiệu chi tiết Sư đoàn và các Trung đoàn sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/tin-tuc-su-kien"
            element={
              <PlaceholderPage
                sectionTitle="Tin tức - Sự kiện"
                phaseNote="Trang tổng hợp chuyên mục Tin tức - Sự kiện sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/huan-luyen-chien-dau"
            element={
              <PlaceholderPage
                sectionTitle="Huấn luyện chiến đấu"
                phaseNote="Trang tổng hợp chuyên mục Huấn luyện chiến đấu sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/chuyen-doi-so"
            element={
              <PlaceholderPage
                sectionTitle="Chuyển đổi số"
                phaseNote="Trang tổng hợp chuyên mục Chuyển đổi số sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/tim-kiem"
            element={
              <PlaceholderPage
                sectionTitle="Tìm kiếm bài viết"
                phaseNote="Trang tìm kiếm bài viết theo từ khóa sẽ được hoàn thiện trong FE Phase 2."
              />
            }
          />
          <Route
            path="/cms/*"
            element={
              <PlaceholderPage
                sectionTitle="Hệ thống quản trị nội dung (CMS)"
                phaseNote="Trang đăng nhập CMS và phân quyền 3 vai trò (Admin, Biên tập viên, Cộng tác viên) sẽ được hoàn thiện trong FE Phase 3."
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PortalLayout>
    </BrowserRouter>
  );
};

export default App;
