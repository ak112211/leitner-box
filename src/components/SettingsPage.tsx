import type { Settings } from '../types';
import Navigation from './Navigation';
import type { NavigationPage } from './Navigation';
interface Props {
    settings: Settings;
    onTestModeChange: (enabled: boolean) => void;
    onTimedModeChange: (enabled: boolean) => void;
    onNavigate: (page: NavigationPage) => void;
}
export default function SettingsPage({ settings, onTestModeChange, onTimedModeChange, onNavigate }: Props) { return <main><Navigation currentPage="settings" onNavigate={onNavigate}/><h2>Settings</h2><section className="settings-section"><h3>Review settings</h3><label><input type="checkbox" checked={settings.testMode} onChange={e => onTestModeChange(e.target.checked)}/>Enable testing mode</label><p>Review intervals: 1, 2, 4, 8, 16 {settings.testMode ? 'minutes' : 'days'}. Applies to future reviews.</p></section><section className="settings-section"><h3>Study settings</h3><label><input type="checkbox" checked={settings.timedMode} onChange={e => onTimedModeChange(e.target.checked)}/>Enable timed mode</label><p>{settings.timedMode ? '15 seconds per card.' : 'Study without a time limit.'}</p></section></main>; }
