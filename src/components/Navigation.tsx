export type NavigationPage = 'decks' | 'all-cards' | 'settings';
export default function Navigation({ currentPage, onNavigate }: {
    currentPage: NavigationPage;
    onNavigate: (page: NavigationPage) => void;
}) {
    const links: {
        page: NavigationPage;
        label: string;
    }[] = [{ page: 'decks', label: 'Decks' }, { page: 'all-cards', label: 'All Cards' }, { page: 'settings', label: 'Settings' }];
    return <header className="app-header"><div className="brand"><span className="brand-mark" aria-hidden="true">L</span><div><h1>Leitner Box</h1><p>Study a little every day.</p></div></div><nav className="app-navigation" aria-label="Main navigation">{links.map(({ page, label }) => <button key={page} className={currentPage === page ? '' : 'secondary-button'} aria-current={currentPage === page ? 'page' : undefined} onClick={() => onNavigate(page)}>{label}</button>)}</nav></header>;
}
