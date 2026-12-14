import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/auth/register', { 
        username: email, 
        password,
        fullName
      });
      setSuccess('Compte créé avec succès !');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <h2 className="text-3xl font-bold mb-6">Inscription</h2>
        
        {error && <div className="alert alert-error mb-4"><span>{error}</span></div>}
        {success && <div className="alert alert-success mb-4"><span>{success}</span></div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <input 
              type="text" 
              placeholder="Nom complet" 
              className="input input-bordered w-full"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-control">
            <input 
              type="email" 
              placeholder="Email" 
              className="input input-bordered w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-control relative">
            <input 
              type={showPassword ? 'text' : 'password'}
              placeholder="Mot de passe" 
              className="input input-bordered w-full pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-ghost btn-sm btn-circle"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="form-control">
            <input 
              type="file" 
              className="file-input file-input-bordered w-full"
              accept="image/*"
              onChange={(e) => setAvatar(e.target.files[0])}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary w-full"
            disabled={loading}
          >
            {loading ? <span className="loading loading-spinner"></span> : "S'inscrire"}
          </button>
        </form>

        <p className="text-center mt-4 text-sm">
          Déjà un compte ? <Link to="/login" className="link link-primary font-bold">Connectez-vous</Link>
        </p>
      </div>
    </div>
  );
}