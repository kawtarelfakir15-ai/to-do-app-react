import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, ListTodo, Moon, Sun, X } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [themeOpen, setThemeOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Charger le thème sauvegardé au démarrage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
      setIsDark(savedTheme === 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Basculer entre dark et light
  const toggleDarkLight = () => {
    const newTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    setIsDark(!isDark);
  };

  // Changer de thème depuis le sidebar
  const changeTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    setIsDark(theme === 'dark');
    setThemeOpen(false);
  };

  const allThemes = [
    "light", "dark", "cupcake", "bumblebee", "emerald", "corporate",
    "synthwave", "retro", "cyberpunk", "valentine", "halloween",
    "garden", "forest", "aqua", "lofi", "pastel", "fantasy",
    "wireframe", "black", "luxury", "dracula", "cmyk", "autumn",
    "business", "acid", "lemonade", "night", "coffee", "winter", "dim",
    "nord", "sunset"
  ];

  return (
    <>
      <nav className="navbar bg-base-100 shadow-sm px-6 py-3">
        <div className="flex-1 flex items-center gap-2">
          {/* Bouton MENU → Ouvre le sidebar des thèmes */}
          <button 
            onClick={() => setThemeOpen(true)}
            className="btn btn-ghost btn-circle"
            title="Changer le thème"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="btn btn-ghost text-xl font-bold">
            To-Do App
          </Link>
        </div>
        <div className="flex-none gap-2">
          {token && (
            <div className="badge badge-primary badge-lg gap-1">
              <ListTodo className="w-4 h-4" />
              <span>0</span>
            </div>
          )}
          {/* Bouton LUNE/SOLEIL → Basculer dark/light uniquement */}
          <button 
            onClick={toggleDarkLight}
            className="btn btn-ghost btn-circle"
            title={isDark ? 'Mode clair' : 'Mode sombre'}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Sidebar des thèmes (s'ouvre quand on clique sur le menu) */}
      {themeOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div 
            className="fixed inset-0 bg-black/50" 
            onClick={() => setThemeOpen(false)}
          ></div>
          <div className="relative w-80 bg-base-100 shadow-2xl h-full overflow-y-auto animate-slide-in">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Thèmes</h2>
                <button 
                  onClick={() => setThemeOpen(false)}
                  className="btn btn-ghost btn-circle btn-sm"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-1">
                {allThemes.map(theme => (
                  <button
                    key={theme}
                    onClick={() => changeTheme(theme)}
                    className="block w-full text-left px-4 py-2 rounded-lg hover:bg-base-200 transition-colors capitalize"
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}