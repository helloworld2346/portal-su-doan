import React, { useState } from 'react';
import { LuCheck, LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { ImageUploadField } from '../../components/cms/ImageUploadField';
import { USE_MOCK_API, cmsApi } from '../../api';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { CommanderProfile, DeputyCommander, OrgUnitItem } from '../../types';

type TabKey = 'commanders' | 'deputies' | 'regiments' | 'battalions' | 'companies';

export const CmsLeadershipPage: React.FC = () => {
  const { settings, setSettings } = useAppStore();
  const [activeTab, setActiveTab] = useState<TabKey>('commanders');
  const [savedToast, setSavedToast] = useState('');

  // Local editable state for command label & commanders
  const [commandLabel, setCommandLabel] = useState(
    settings.org_structure.command_label
  );
  const [commanders, setCommanders] = useState<CommanderProfile[]>(
    settings.commanders
  );

  // Add Deputy form
  const [depTitle, setDepTitle] = useState('Phó Sư đoàn trưởng');
  const [depRank, setDepRank] = useState('Đại tá');
  const [depName, setDepName] = useState('');
  const [depNote, setDepNote] = useState('');
  const [depAvatar, setDepAvatar] = useState('');

  // Add Battalion / Company form
  const [unitCode, setUnitCode] = useState('');
  const [unitName, setUnitName] = useState('');
  const [unitSpec, setUnitSpec] = useState('');
  const [unitLogo, setUnitLogo] = useState('/logo-su-doan-5.png');

  const showSaved = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(''), 2500);
  };

  const updateCommanderField = (
    id: number,
    field: keyof CommanderProfile,
    value: string | string[]
  ) => {
    setCommanders((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const syncLeadershipToBackend = async (
    nextCommanders: CommanderProfile[],
    nextOrg: typeof settings.org_structure,
    msg: string
  ) => {
    if (!USE_MOCK_API) {
      try {
        const updated = await cmsApi.settings.update({
          commanders: nextCommanders,
          org_structure: nextOrg,
        });
        setSettings(updated);
        showSaved(msg);
      } catch {}
      return;
    }
    setSettings((prev) => ({
      ...prev,
      commanders: nextCommanders,
      org_structure: nextOrg,
    }));
    showSaved(msg);
  };

  const [confirmAction, setConfirmAction] = useState<
    | { type: 'saveCommanders' }
    | { type: 'addDeputy' }
    | { type: 'deleteDeputy'; id: number; name: string }
    | { type: 'addOrgUnit'; kind: 'battalions' | 'companies' }
    | { type: 'deleteOrgUnit'; kind: 'battalions' | 'companies'; id: number; name: string }
    | null
  >(null);

  const handleSaveCommanders = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmAction({ type: 'saveCommanders' });
  };

  const handleAddDeputy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depName.trim()) return;
    setConfirmAction({ type: 'addDeputy' });
  };

  const handleDeleteDeputy = (id: number) => {
    const target = settings.org_structure.deputies.find((d) => d.id === id);
    setConfirmAction({
      type: 'deleteDeputy',
      id,
      name: target?.full_name || `#${id}`,
    });
  };

  const handleAddOrgUnit = (kind: 'battalions' | 'companies', e: React.FormEvent) => {
    e.preventDefault();
    if (!unitCode.trim() || !unitName.trim()) return;
    setConfirmAction({ type: 'addOrgUnit', kind });
  };

  const handleDeleteOrgUnit = (kind: 'battalions' | 'companies', id: number) => {
    const target = settings.org_structure[kind].find((u) => u.id === id);
    setConfirmAction({
      type: 'deleteOrgUnit',
      kind,
      id,
      name: target?.name || `#${id}`,
    });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'saveCommanders') {
      const nextOrg = {
        ...settings.org_structure,
        command_label: commandLabel.trim() || settings.org_structure.command_label,
      };
      await syncLeadershipToBackend(
        commanders,
        nextOrg,
        'Đã lưu thông tin Đảng ủy & Chỉ huy Sư đoàn 5.'
      );
      return;
    }

    if (action.type === 'addDeputy') {
      const item: DeputyCommander = {
        id: Date.now(),
        title: depTitle.trim(),
        rank: depRank.trim(),
        full_name: depName.trim(),
        unit_note: depNote.trim(),
        avatar_url: depAvatar.trim(),
      };
      const nextOrg = {
        ...settings.org_structure,
        deputies: [...settings.org_structure.deputies, item],
      };
      await syncLeadershipToBackend(
        settings.commanders,
        nextOrg,
        'Đã thêm Phó Thủ trưởng Sư đoàn 5.'
      );
      setDepName('');
      setDepNote('');
      setDepAvatar('');
      return;
    }

    if (action.type === 'deleteDeputy') {
      const nextOrg = {
        ...settings.org_structure,
        deputies: settings.org_structure.deputies.filter((d) => d.id !== action.id),
      };
      await syncLeadershipToBackend(settings.commanders, nextOrg, 'Đã xóa Phó Thủ trưởng.');
      return;
    }

    if (action.type === 'addOrgUnit') {
      const item: OrgUnitItem = {
        id: Date.now(),
        code: unitCode.trim(),
        name: unitName.trim(),
        specialty: unitSpec.trim(),
        logo_url: unitLogo.trim(),
      };
      const nextOrg = {
        ...settings.org_structure,
        [action.kind]: [...settings.org_structure[action.kind], item],
      };
      await syncLeadershipToBackend(
        settings.commanders,
        nextOrg,
        action.kind === 'battalions'
          ? 'Đã thêm Tiểu đoàn trực thuộc.'
          : 'Đã thêm Đại đội trực thuộc.'
      );
      setUnitCode('');
      setUnitName('');
      setUnitSpec('');
      setUnitLogo('/logo-su-doan-5.png');
      return;
    }

    if (action.type === 'deleteOrgUnit') {
      const nextOrg = {
        ...settings.org_structure,
        [action.kind]: settings.org_structure[action.kind].filter((u) => u.id !== action.id),
      };
      await syncLeadershipToBackend(settings.commanders, nextOrg, 'Đã xóa đơn vị.');
    }
  };

  const updateDeputyAvatar = async (id: number, avatarUrl: string) => {
    const nextOrg = {
      ...settings.org_structure,
      deputies: settings.org_structure.deputies.map((d) =>
        d.id === id ? { ...d, avatar_url: avatarUrl } : d
      ),
    };
    await syncLeadershipToBackend(
      settings.commanders,
      nextOrg,
      'Đã cập nhật ảnh Phó Thủ trưởng.'
    );
  };

  const updateRegimentLogo = async (id: number, logoUrl: string) => {
    const nextOrg = {
      ...settings.org_structure,
      regiments: settings.org_structure.regiments.map((r) =>
        r.id === id ? { ...r, logo_url: logoUrl } : r
      ),
    };
    await syncLeadershipToBackend(
      settings.commanders,
      nextOrg,
      'Đã cập nhật logo Trung đoàn.'
    );
  };

  const updateOrgUnitLogo = async (
    kind: 'battalions' | 'companies',
    id: number,
    logoUrl: string
  ) => {
    const nextOrg = {
      ...settings.org_structure,
      [kind]: settings.org_structure[kind].map((u) =>
        u.id === id ? { ...u, logo_url: logoUrl } : u
      ),
    };
    await syncLeadershipToBackend(
      settings.commanders,
      nextOrg,
      'Đã cập nhật logo đơn vị.'
    );
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'commanders', label: 'Đảng ủy & Thủ trưởng Sư đoàn' },
    { key: 'deputies', label: 'Các Phó Thủ trưởng (có ảnh)' },
    { key: 'regiments', label: 'Các Trung đoàn (Logo)' },
    { key: 'battalions', label: 'Các Tiểu đoàn trực thuộc (Logo)' },
    { key: 'companies', label: 'Các Đại đội trực thuộc (Logo)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Quản lý Thủ trưởng &amp; Cơ cấu tổ chức Sư đoàn 5
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Cập nhật ảnh chân dung Thủ trưởng &amp; Phó Thủ trưởng, logo các Trung đoàn, Tiểu đoàn và Đại đội trực thuộc.
          </p>
        </div>
        {savedToast && (
          <div className="mt-2 sm:mt-0 inline-flex items-center px-3 py-1.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
            <LuCheck className="w-4 h-4 mr-1.5" />
            {savedToast}
          </div>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap border-b border-border-subtle">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setActiveTab(t.key);
              setUnitCode('');
              setUnitName('');
              setUnitSpec('');
              setUnitLogo('/logo-su-doan-5.png');
            }}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors mr-1 ${
              activeTab === t.key
                ? 'border-primary text-primary-dark bg-white'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Commanders & Party Committee label */}
      {activeTab === 'commanders' && (
        <form onSubmit={handleSaveCommanders} className="space-y-5 text-xs">
          <div className="bg-white rounded-md border border-border-subtle p-5 shadow-sm">
            <label className="block font-bold uppercase tracking-wider text-primary-dark mb-2">
              Tiêu đề khối Đảng ủy &amp; Chỉ huy Sư đoàn
            </label>
            <input
              type="text"
              value={commandLabel}
              onChange={(e) => setCommandLabel(e.target.value)}
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded font-semibold"
            />
          </div>

          <div className="-mx-2 flex flex-wrap">
            {commanders.map((cmd) => (
              <div key={cmd.id} className="w-full lg:w-1/2 px-2 mb-4">
                <div className="bg-white rounded-md border border-border-subtle p-5 shadow-sm space-y-3">
                  <div className="flex items-center border-b border-border-subtle pb-3">
                    <img
                      src={cmd.avatar_url}
                      alt={cmd.full_name}
                      className="w-12 h-14 object-cover rounded border border-border-subtle mr-3 flex-shrink-0"
                    />
                    <div>
                      <div className="text-[11px] font-bold uppercase text-[#8B1A1A]">
                        {cmd.title}
                      </div>
                      <div className="font-serif text-base font-bold text-ink">
                        {cmd.rank} {cmd.full_name}
                      </div>
                    </div>
                  </div>

                  <div className="-mx-2 flex flex-wrap">
                    <div className="w-1/2 px-2 mb-2">
                      <label className="block font-semibold mb-1">Chức danh</label>
                      <input
                        type="text"
                        value={cmd.title}
                        onChange={(e) =>
                          updateCommanderField(cmd.id, 'title', e.target.value)
                        }
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                      />
                    </div>
                    <div className="w-1/2 px-2 mb-2">
                      <label className="block font-semibold mb-1">Quân hàm</label>
                      <input
                        type="text"
                        value={cmd.rank}
                        onChange={(e) =>
                          updateCommanderField(cmd.id, 'rank', e.target.value)
                        }
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                      />
                    </div>
                    <div className="w-2/3 px-2 mb-2">
                      <label className="block font-semibold mb-1">Họ và tên</label>
                      <input
                        type="text"
                        value={cmd.full_name}
                        onChange={(e) =>
                          updateCommanderField(cmd.id, 'full_name', e.target.value)
                        }
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded font-semibold"
                      />
                    </div>
                    <div className="w-1/3 px-2 mb-2">
                      <label className="block font-semibold mb-1">Năm sinh</label>
                      <input
                        type="text"
                        value={cmd.birth_year}
                        onChange={(e) =>
                          updateCommanderField(cmd.id, 'birth_year', e.target.value)
                        }
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                      />
                    </div>
                    <div className="w-2/3 px-2 mb-2">
                      <label className="block font-semibold mb-1">Quê quán</label>
                      <input
                        type="text"
                        value={cmd.hometown}
                        onChange={(e) =>
                          updateCommanderField(cmd.id, 'hometown', e.target.value)
                        }
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                      />
                    </div>
                    <div className="w-1/3 px-2 mb-2">
                      <label className="block font-semibold mb-1">Dân tộc</label>
                      <input
                        type="text"
                        value={cmd.ethnicity}
                        onChange={(e) =>
                          updateCommanderField(cmd.id, 'ethnicity', e.target.value)
                        }
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                      />
                    </div>
                  </div>

                  <ImageUploadField
                    label="Ảnh chân dung Thủ trưởng"
                    category="portraits"
                    value={cmd.avatar_url}
                    onChange={(url) =>
                      updateCommanderField(cmd.id, 'avatar_url', url)
                    }
                    previewShape="portrait"
                  />

                  <div>
                    <label className="block font-semibold mb-1">
                      Chức vụ (mỗi dòng 1 chức vụ)
                    </label>
                    <textarea
                      rows={3}
                      value={cmd.positions.join('\n')}
                      onChange={(e) =>
                        updateCommanderField(
                          cmd.id,
                          'positions',
                          e.target.value.split('\n').filter((s) => s.trim() !== '')
                        )
                      }
                      className="w-full p-2.5 bg-page-bg border border-border-subtle rounded"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">
                      Khen thưởng (mỗi dòng 1 mục)
                    </label>
                    <textarea
                      rows={3}
                      value={cmd.awards.join('\n')}
                      onChange={(e) =>
                        updateCommanderField(
                          cmd.id,
                          'awards',
                          e.target.value.split('\n').filter((s) => s.trim() !== '')
                        )
                      }
                      className="w-full p-2.5 bg-page-bg border border-border-subtle rounded"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <button
              type="submit"
              className="inline-flex items-center px-5 py-2.5 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
            >
              <LuSave className="w-4 h-4 mr-2" />
              Lưu thay đổi Thủ trưởng Sư đoàn
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Deputy Commanders (with Avatar Upload) */}
      {activeTab === 'deputies' && (
        <div className="space-y-5 text-xs">
          <form
            onSubmit={handleAddDeputy}
            className="bg-white rounded-md border border-border-subtle p-5 shadow-sm space-y-3"
          >
            <div className="font-bold uppercase tracking-wider text-primary-dark">
              Thêm Phó Thủ trưởng Sư đoàn 5
            </div>
            <div className="-mx-2 flex flex-wrap items-end">
              <div className="w-full sm:w-3/12 px-2 mb-2">
                <label className="block font-semibold mb-1">Chức vụ *</label>
                <input
                  type="text"
                  required
                  value={depTitle}
                  onChange={(e) => setDepTitle(e.target.value)}
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-full sm:w-2/12 px-2 mb-2">
                <label className="block font-semibold mb-1">Quân hàm</label>
                <input
                  type="text"
                  value={depRank}
                  onChange={(e) => setDepRank(e.target.value)}
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-full sm:w-3/12 px-2 mb-2">
                <label className="block font-semibold mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={depName}
                  onChange={(e) => setDepName(e.target.value)}
                  placeholder="Nguyễn Văn B"
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-full sm:w-4/12 px-2 mb-2">
                <label className="block font-semibold mb-1">Ghi chú phụ trách</label>
                <input
                  type="text"
                  value={depNote}
                  onChange={(e) => setDepNote(e.target.value)}
                  placeholder="Phụ trách công tác Tham mưu, Huấn luyện..."
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
            </div>

            <div className="-mx-2 flex flex-wrap items-end">
              <div className="w-full sm:w-10/12 px-2 mb-2 sm:mb-0">
                <ImageUploadField
                  label="Ảnh chân dung Phó Thủ trưởng"
                  category="portraits"
                  value={depAvatar}
                  onChange={setDepAvatar}
                  compact
                />
              </div>
              <div className="w-full sm:w-2/12 px-2">
                <button
                  type="submit"
                  className="w-full h-8 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold"
                >
                  <LuPlus className="w-4 h-4 mr-1" />
                  Thêm mới
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white rounded-md border border-border-subtle shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-page-bg border-b border-border-subtle text-ink-muted uppercase text-[11px] font-bold">
                  <th className="py-3 px-4 w-20">Ảnh</th>
                  <th className="py-3 px-4">Chức vụ &amp; Họ tên</th>
                  <th className="py-3 px-4">Lĩnh vực phụ trách</th>
                  <th className="py-3 px-4 w-64">Thay ảnh chân dung</th>
                  <th className="py-3 px-4 text-right">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {settings.org_structure.deputies.map((d) => (
                  <tr key={d.id} className="hover:bg-page-bg/60">
                    <td className="py-3 px-4">
                      {d.avatar_url ? (
                        <img
                          src={d.avatar_url}
                          alt={d.full_name}
                          className="w-11 h-14 object-cover object-top rounded border border-border-subtle"
                        />
                      ) : (
                        <div className="w-11 h-14 rounded bg-page-bg border border-border-subtle flex items-center justify-center font-bold text-ink-muted">
                          ?
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[11px] font-bold text-[#8B1A1A]">
                        {d.title}
                      </div>
                      <div className="font-bold text-ink text-sm">
                        {d.rank} {d.full_name}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-ink-muted">{d.unit_note}</td>
                    <td className="py-3 px-4">
                      <ImageUploadField
                        label=""
                        category="portraits"
                        value={d.avatar_url || ''}
                        onChange={(url) => updateDeputyAvatar(d.id, url)}
                        compact
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteDeputy(d.id)}
                        className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-[#8B1A1A] hover:text-white text-[#8B1A1A]"
                      >
                        <LuTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Regiments (Logo Upload) */}
      {activeTab === 'regiments' && (
        <div className="bg-white rounded-md border border-border-subtle shadow-sm overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-page-bg border-b border-border-subtle text-ink-muted uppercase text-[11px] font-bold">
                <th className="py-3 px-4 w-20">Logo</th>
                <th className="py-3 px-4">Tên Trung đoàn</th>
                <th className="py-3 px-4">Ghi chú</th>
                <th className="py-3 px-4 w-72">Tải / Đổi Logo đơn vị</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {settings.org_structure.regiments.map((r) => (
                <tr key={r.id} className="hover:bg-page-bg/60">
                  <td className="py-3 px-4">
                    {r.logo_url ? (
                      <img
                        src={r.logo_url}
                        alt={r.name}
                        className="w-11 h-11 object-contain rounded border border-border-subtle bg-page-bg p-0.5"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded bg-page-bg border border-border-subtle flex items-center justify-center font-bold text-ink-muted">
                        E
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-bold text-ink">{r.name}</td>
                  <td className="py-3 px-4 text-ink-muted">{r.note}</td>
                  <td className="py-3 px-4">
                    <ImageUploadField
                      label=""
                      category="logos"
                      value={r.logo_url || ''}
                      onChange={(url) => updateRegimentLogo(r.id, url)}
                      compact
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4 & TAB 5: Battalions & Companies (with Logo Upload) */}
      {(activeTab === 'battalions' || activeTab === 'companies') && (
        <div className="space-y-5 text-xs">
          <form
            onSubmit={(e) => handleAddOrgUnit(activeTab, e)}
            className="bg-white rounded-md border border-border-subtle p-5 shadow-sm space-y-3"
          >
            <div className="font-bold uppercase tracking-wider text-primary-dark">
              {activeTab === 'battalions'
                ? 'Thêm Tiểu đoàn trực thuộc'
                : 'Thêm Đại đội trực thuộc'}
            </div>
            <div className="-mx-2 flex flex-wrap items-end">
              <div className="w-full sm:w-2/12 px-2 mb-2">
                <label className="block font-semibold mb-1">Phiên hiệu *</label>
                <input
                  type="text"
                  required
                  value={unitCode}
                  onChange={(e) => setUnitCode(e.target.value)}
                  placeholder={activeTab === 'battalions' ? 'd14' : 'c20'}
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded font-mono"
                />
              </div>
              <div className="w-full sm:w-5/12 px-2 mb-2">
                <label className="block font-semibold mb-1">Tên đơn vị *</label>
                <input
                  type="text"
                  required
                  value={unitName}
                  onChange={(e) => setUnitName(e.target.value)}
                  placeholder={
                    activeTab === 'battalions'
                      ? 'Tiểu đoàn 14 Phòng không'
                      : 'Đại đội 20 Trinh sát'
                  }
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-full sm:w-5/12 px-2 mb-2">
                <label className="block font-semibold mb-1">Binh chủng / Nhiệm vụ</label>
                <input
                  type="text"
                  value={unitSpec}
                  onChange={(e) => setUnitSpec(e.target.value)}
                  placeholder="Phòng không, Công binh, Thông tin..."
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
            </div>

            <div className="-mx-2 flex flex-wrap items-end">
              <div className="w-full sm:w-10/12 px-2 mb-2 sm:mb-0">
                <ImageUploadField
                  label="Logo đơn vị"
                  category="logos"
                  value={unitLogo}
                  onChange={setUnitLogo}
                  compact
                />
              </div>
              <div className="w-full sm:w-2/12 px-2">
                <button
                  type="submit"
                  className="w-full h-8 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold"
                >
                  <LuPlus className="w-4 h-4 mr-1" />
                  Thêm
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white rounded-md border border-border-subtle shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-page-bg border-b border-border-subtle text-ink-muted uppercase text-[11px] font-bold">
                  <th className="py-3 px-4 w-16">Logo</th>
                  <th className="py-3 px-4 w-24">Phiên hiệu</th>
                  <th className="py-3 px-4">Tên đơn vị</th>
                  <th className="py-3 px-4">Chuyên ngành</th>
                  <th className="py-3 px-4 w-64">Tải / Đổi Logo</th>
                  <th className="py-3 px-4 text-right">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {settings.org_structure[activeTab].map((u) => (
                  <tr key={u.id} className="hover:bg-page-bg/60">
                    <td className="py-3 px-4">
                      {u.logo_url ? (
                        <img
                          src={u.logo_url}
                          alt={u.name}
                          className="w-10 h-10 object-contain rounded border border-border-subtle bg-page-bg p-0.5"
                        />
                      ) : (
                        <span className="w-10 h-10 rounded bg-primary text-white font-mono text-xs font-extrabold uppercase flex items-center justify-center">
                          {u.code}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-primary-dark">
                      {u.code}
                    </td>
                    <td className="py-3 px-4 font-bold text-ink">{u.name}</td>
                    <td className="py-3 px-4 text-ink-muted">{u.specialty}</td>
                    <td className="py-3 px-4">
                      <ImageUploadField
                        label=""
                        category="logos"
                        value={u.logo_url || ''}
                        onChange={(url) => updateOrgUnitLogo(activeTab, u.id, url)}
                        compact
                      />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteOrgUnit(activeTab, u.id)}
                        className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-[#8B1A1A] hover:text-white text-[#8B1A1A]"
                      >
                        <LuTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'deleteDeputy' || confirmAction?.type === 'deleteOrgUnit'
            ? 'Xác nhận xóa'
            : confirmAction?.type === 'addDeputy'
            ? 'Xác nhận thêm Phó Thủ trưởng'
            : confirmAction?.type === 'addOrgUnit'
            ? 'Xác nhận thêm đơn vị trực thuộc'
            : 'Xác nhận lưu thông tin Chỉ huy'
        }
        message={
          confirmAction?.type === 'deleteDeputy'
            ? `Bạn có chắc chắn muốn xóa Phó Thủ trưởng "${confirmAction.name}"?`
            : confirmAction?.type === 'deleteOrgUnit'
            ? `Bạn có chắc chắn muốn xóa đơn vị "${confirmAction.name}"?`
            : confirmAction?.type === 'addDeputy'
            ? `Thêm Phó Thủ trưởng "${depName.trim()}" vào cơ cấu tổ chức Sư đoàn 5?`
            : confirmAction?.type === 'addOrgUnit'
            ? `Thêm đơn vị "${unitName.trim()}" vào danh sách trực thuộc?`
            : 'Lưu toàn bộ thay đổi thông tin Đảng ủy & Thủ trưởng Sư đoàn 5?'
        }
        confirmLabel={
          confirmAction?.type === 'deleteDeputy' || confirmAction?.type === 'deleteOrgUnit'
            ? 'Xóa'
            : 'Xác nhận'
        }
        variant={
          confirmAction?.type === 'deleteDeputy' || confirmAction?.type === 'deleteOrgUnit'
            ? 'danger'
            : 'primary'
        }
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
