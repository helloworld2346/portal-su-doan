import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LuArrowLeft, LuLock, LuShield, LuUser } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { QUAN_HIEU_DATA_URI } from '../../assets/placeholders';
import { USE_MOCK_API } from '../../api';

export const CmsLoginPage: React.FC = () => {
  const { settings, loginDemo, loginWithCredentials, loginAsRole } = useAppStore();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [logoSrc, setLogoSrc] = useState('/logo-su-doan-5.png');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }
    if (USE_MOCK_API) {
      const user = loginDemo(username);
      if (!user) {
        setError('Tài khoản không tồn tại hoặc đã bị khóa. Dùng thử: admin, bientap hoặc congtacvien.');
        return;
      }
      navigate('/cms');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithCredentials(username, password);
      navigate('/cms');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản và mật khẩu.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRole = (role: 'admin' | 'editor' | 'contributor') => {
    loginAsRole(role);
    navigate('/cms');
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden"
      style={{
        background:
          'linear-gradient(140deg, #0B2D3D 0%, #134E63 48%, #186885 100%)',
      }}
    >
      {/* Subtle Dong Son Drum Background */}
      <img
        src="/login-bg-dongson.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-1/2 left-1/2 w-[680px] max-w-none opacity-[0.12]"
        style={{ transform: 'translate(-50%, -50%)' }}
      />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Back to Portal link */}
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center text-xs font-semibold text-white/85 hover:text-accent transition-colors"
          >
            <LuArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            <span>Quay lại Cổng thông tin</span>
          </Link>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-md shadow-2xl border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="px-6 pt-7 pb-5 text-center border-b border-border-subtle/80 bg-page-bg/60">
            <img
              src={logoSrc}
              onError={() => setLogoSrc(QUAN_HIEU_DATA_URI)}
              alt={settings.unit_name}
              className="w-16 h-16 object-contain mx-auto mb-3 drop-shadow"
            />
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              {settings.unit_subname}
            </div>
            <h1 className="mt-1 font-serif text-xl font-black uppercase text-ink">
              Hệ thống Quản trị CMS
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              {settings.site_title}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 p-3 rounded bg-[#FDF2F2] border border-[#F2CACA] text-xs font-medium text-[#9E1C1C]">
                {error}
              </div>
            )}

            <div className="mb-4">
              <label
                htmlFor="cms-username"
                className="block text-xs font-bold text-ink mb-1.5"
              >
                Tên đăng nhập
              </label>
              <div className="relative">
                <LuUser className="w-4 h-4 text-ink-muted absolute left-3 top-2.5 pointer-events-none" />
                <input
                  id="cms-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên tài khoản (VD: admin)"
                  className="w-full h-10 pl-9 pr-3 text-sm text-ink bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="mb-5">
              <label
                htmlFor="cms-password"
                className="block text-xs font-bold text-ink mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <LuLock className="w-4 h-4 text-ink-muted absolute left-3 top-2.5 pointer-events-none" />
                <input
                  id="cms-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full h-10 pl-9 pr-3 text-sm text-ink bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded bg-primary hover:bg-primary-dark disabled:opacity-60 text-white text-sm font-bold tracking-wide transition-colors shadow-sm"
            >
              {submitting ? 'Đang xác thực...' : 'Đăng nhập hệ thống'}
            </button>

            {/* Quick Demo Role Switcher (only shown in Mock / Dev mode) */}
            {USE_MOCK_API && (
              <div className="mt-6 pt-5 border-t border-border-subtle/80">
                <div className="flex items-center justify-center text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-3">
                  <LuShield className="w-3.5 h-3.5 text-primary mr-1.5" />
                  <span>Đăng nhập nhanh 3 vai trò (Chế độ Demo)</span>
                </div>
                <div className="-mx-1 flex flex-wrap">
                  <div className="w-1/3 px-1">
                    <button
                      type="button"
                      onClick={() => handleQuickRole('admin')}
                      className="w-full py-2 px-2 rounded bg-[#8B1A1A] hover:bg-[#6D1212] text-white text-[11px] font-bold transition-colors"
                    >
                      Admin
                    </button>
                  </div>
                  <div className="w-1/3 px-1">
                    <button
                      type="button"
                      onClick={() => handleQuickRole('editor')}
                      className="w-full py-2 px-2 rounded bg-primary-dark hover:bg-[#124E63] text-white text-[11px] font-bold transition-colors"
                    >
                      Biên tập viên
                    </button>
                  </div>
                  <div className="w-1/3 px-1">
                    <button
                      type="button"
                      onClick={() => handleQuickRole('contributor')}
                      className="w-full py-2 px-2 rounded bg-page-bg hover:bg-primary/15 text-ink border border-border-subtle text-[11px] font-bold transition-colors"
                    >
                      Cộng tác viên
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
