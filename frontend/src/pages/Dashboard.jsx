import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Check, LogOut, User } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [filter, setFilter] = useState('all');

  const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await api.get('/auth/profile');
        setUser(userRes.data);
        const todosRes = await api.get('/todos');
        setTodos(todosRes.data);
      } catch (err) {
        console.error("Erreur:", err);
      }
    };
    fetchData();
  }, []);

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    try {
      const res = await api.post('/todos', { title: newTodo });
      setTodos([res.data, ...todos]);
      setNewTodo('');
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTodo = async (id, currentStatus) => {
    try {
      const res = await api.put(`/todos/${id}`, { completed: !currentStatus });
      setTodos(todos.map(t => t._id === id ? res.data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos(todos.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  if (!user) return (
    <div className="flex justify-center items-center min-h-[50vh]">
      <span className="loading loading-ring loading-lg"></span>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* En-tête utilisateur */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="avatar placeholder">
            <div className="bg-primary text-primary-content rounded-full w-12">
              <span className="text-xl">{user.username?.charAt(0).toUpperCase()}</span>
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              Bonjour, {user.fullName ? user.fullName.split(' ')[0] : user.username.split('@')[0]} !
            </h1>
            <p className="text-sm text-gray-500">Gérez vos tâches efficacement</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost btn-circle">
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Formulaire d'ajout */}
      <form onSubmit={handleAddTodo} className="flex gap-2 mb-6">
        <input 
          type="text" 
          placeholder="Ajouter une nouvelle tâche..." 
          className="input input-bordered flex-1"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          <Plus className="w-5 h-5" />
        </button>
      </form>

      {/* Filtres */}
      <div className="flex gap-2 mb-6">
        {['all', 'active', 'completed'].map(f => (
          <button 
            key={f} 
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'Toutes' : f === 'active' ? 'À faire' : 'Terminées'}
          </button>
        ))}
      </div>

      {/* Liste des tâches */}
      <div className="space-y-2">
        {filteredTodos.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            <p className="text-lg">Aucune tâche à afficher</p>
            <p className="text-sm mt-2">Ajoutez votre première tâche ci-dessus !</p>
          </div>
        ) : (
          filteredTodos.map(todo => (
            <div 
              key={todo._id} 
              className={`card card-side bg-base-200 shadow-sm p-4 flex items-center justify-between ${todo.completed ? 'opacity-60' : ''}`}
            >
              <div className="flex items-center gap-3 flex-1">
                <input 
                  type="checkbox" 
                  className="checkbox checkbox-primary"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo._id, todo.completed)}
                />
                <span className={`text-base ${todo.completed ? 'line-through text-gray-500' : ''}`}>
                  {todo.title}
                </span>
              </div>
              <button 
                onClick={() => deleteTodo(todo._id)}
                className="btn btn-ghost btn-sm btn-circle text-error"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Statistiques */}
      <div className="stats shadow mt-8 w-full">
        <div className="stat">
          <div className="stat-title">Total</div>
          <div className="stat-value text-primary">{todos.length}</div>
        </div>
        <div className="stat">
          <div className="stat-title">À faire</div>
          <div className="stat-value">{todos.filter(t => !t.completed).length}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Terminées</div>
          <div className="stat-value">{todos.filter(t => t.completed).length}</div>
        </div>
      </div>
    </div>
  );
}