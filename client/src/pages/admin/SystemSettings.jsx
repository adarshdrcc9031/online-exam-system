import { useState, useEffect } from 'react';
import { HiCog, HiMail, HiShieldCheck, HiColorSwatch, HiSave, HiRefresh } from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'examPro_systemSettings';

const defaultSettings = {
  siteName: 'ExamPro',
  defaultPassingPercentage: 40,
  maxExamDuration: 180,
  allowNegativeMarking: true,
  defaultNegativeMarks: 0.25,
  enableTabSwitchDetection: true,
  maxTabSwitches: 3,
  enableEmailNotifications: true,
  enableAutoGrading: true,
  resultsVisibility: 'immediate',
  enableStudentRegistration: true,
  requireEmailVerification: true,
  sessionTimeout: 30,
  primaryColor: 'indigo',
};

const SystemSettings = () => {
  const { user } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [settings, setSettings] = useState(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(saved) });
      } catch {
        setSettings(defaultSettings);
      }
    }
  }, []);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await new Promise(r => setTimeout(r, 600));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      toast.success('Settings saved successfully!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    localStorage.removeItem(STORAGE_KEY);
    toast.success('Settings reset to defaults');
  };

  const tabs = [
    { id: 'general', label: 'General', icon: HiCog },
    { id: 'exam', label: 'Exam Rules', icon: HiShieldCheck },
    { id: 'notifications', label: 'Notifications', icon: HiMail },
    { id: 'appearance', label: 'Appearance', icon: HiColorSwatch },
  ];

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );

  const SettingRow = ({ label, description, children }) => (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="pr-4">
        <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HiCog className="w-7 h-7 text-primary-600" /> System Settings
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure your examination platform</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <HiRefresh className="w-4 h-4" /> Reset
          </button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors">
            <HiSave className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        {activeTab === 'general' && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">General Settings</h3>
            <SettingRow label="Site Name" description="Display name of the platform">
              <input type="text" value={settings.siteName} onChange={e => handleChange('siteName', e.target.value)}
                className="w-48 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </SettingRow>
            <SettingRow label="Student Registration" description="Allow students to self-register">
              <Toggle checked={settings.enableStudentRegistration} onChange={v => handleChange('enableStudentRegistration', v)} />
            </SettingRow>
            <SettingRow label="Email Verification" description="Require email verification on signup">
              <Toggle checked={settings.requireEmailVerification} onChange={v => handleChange('requireEmailVerification', v)} />
            </SettingRow>
            <SettingRow label="Session Timeout (min)" description="Auto-logout after inactivity">
              <input type="number" min="5" max="120" value={settings.sessionTimeout} onChange={e => handleChange('sessionTimeout', Number(e.target.value))}
                className="w-24 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </SettingRow>
          </div>
        )}

        {activeTab === 'exam' && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Exam Rules</h3>
            <SettingRow label="Default Passing %" description="Minimum percentage to pass">
              <input type="number" min="0" max="100" value={settings.defaultPassingPercentage} onChange={e => handleChange('defaultPassingPercentage', Number(e.target.value))}
                className="w-24 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </SettingRow>
            <SettingRow label="Max Duration (min)" description="Maximum allowed exam duration">
              <input type="number" min="5" max="600" value={settings.maxExamDuration} onChange={e => handleChange('maxExamDuration', Number(e.target.value))}
                className="w-24 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </SettingRow>
            <SettingRow label="Negative Marking" description="Deduct marks for wrong answers">
              <Toggle checked={settings.allowNegativeMarking} onChange={v => handleChange('allowNegativeMarking', v)} />
            </SettingRow>
            {settings.allowNegativeMarking && (
              <SettingRow label="Negative Marks" description="Marks to deduct per wrong answer">
                <input type="number" step="0.25" min="0" max="5" value={settings.defaultNegativeMarks} onChange={e => handleChange('defaultNegativeMarks', Number(e.target.value))}
                  className="w-24 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </SettingRow>
            )}
            <SettingRow label="Tab Switch Detection" description="Monitor if student switches tabs">
              <Toggle checked={settings.enableTabSwitchDetection} onChange={v => handleChange('enableTabSwitchDetection', v)} />
            </SettingRow>
            {settings.enableTabSwitchDetection && (
              <SettingRow label="Max Tab Switches" description="Auto-submit after this many switches">
                <input type="number" min="1" max="20" value={settings.maxTabSwitches} onChange={e => handleChange('maxTabSwitches', Number(e.target.value))}
                  className="w-24 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </SettingRow>
            )}
            <SettingRow label="Auto Grading" description="Grade exams automatically on submit">
              <Toggle checked={settings.enableAutoGrading} onChange={v => handleChange('enableAutoGrading', v)} />
            </SettingRow>
            <SettingRow label="Results Visibility" description="When students see their results">
              <select value={settings.resultsVisibility} onChange={e => handleChange('resultsVisibility', e.target.value)}
                className="w-40 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                <option value="immediate">Immediate</option>
                <option value="after_review">After Review</option>
                <option value="manual">Manual Release</option>
              </select>
            </SettingRow>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notification Settings</h3>
            <SettingRow label="Email Notifications" description="Send email notifications to users">
              <Toggle checked={settings.enableEmailNotifications} onChange={v => handleChange('enableEmailNotifications', v)} />
            </SettingRow>
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">SMTP Configuration</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Email settings are configured via environment variables on the server (.env file). Current SMTP service: <span className="font-mono text-primary-600 dark:text-primary-400">Gmail</span>
              </p>
            </div>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Appearance</h3>
            <SettingRow label="Dark Mode" description="Toggle between light and dark themes">
              <Toggle checked={darkMode} onChange={toggleDarkMode} />
            </SettingRow>
            <SettingRow label="Primary Color" description="Main accent color">
              <select value={settings.primaryColor} onChange={e => handleChange('primaryColor', e.target.value)}
                className="w-36 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                <option value="indigo">Indigo</option>
                <option value="blue">Blue</option>
                <option value="purple">Purple</option>
                <option value="emerald">Emerald</option>
                <option value="rose">Rose</option>
              </select>
            </SettingRow>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="text-center text-xs text-gray-400 dark:text-gray-500 pb-4">
        Logged in as <span className="font-medium">{user?.name}</span> ({user?.role})
      </div>
    </div>
  );
};

export default SystemSettings;
