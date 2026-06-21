import { useState } from 'react';
import {
  UserPlus,
  UserCheck,
  UserX,
  Shield,
  KeyRound,
  Trash2,
  X,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type UserItem = {
  id: string;
  name: string;
  email: string;
  role: 'gerente' | 'empleado';
  status: 'active' | 'inactive';
  lastActivity: string;
};

const INITIAL_USERS: UserItem[] = [
  {
    id: 'U001',
    name: 'Juan Rodríguez',
    email: 'gerente@fruteria.com',
    role: 'gerente',
    status: 'active',
    lastActivity: new Date().toISOString()
  },
  {
    id: 'U002',
    name: 'María González',
    email: 'empleado@fruteria.com',
    role: 'empleado',
    status: 'active',
    lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }
];

type ModalType = 'nuevo' | 'password' | null;

function formatLastActivity(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  if (diffMins < 1) return 'Ahora mismo';
  if (diffMins < 60) return `Hace ${diffMins} min`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  return date.toLocaleDateString('es-MX');
}

function generatePassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let pw = '';
  for (let i = 0; i < 10; i++) {
    pw += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pw;
}

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserItem[]>(INITIAL_USERS);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [generatedPw, setGeneratedPw] = useState('');
  const [showPw, setShowPw] = useState(false);

  // Nuevo usuario form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'gerente' | 'empleado'>('empleado');

  // Cambiar contraseña form
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === 'active').length;

  const closeModal = () => {
    setModalType(null);
    setSelectedUser(null);
    setNewName('');
    setNewEmail('');
    setNewRole('empleado');
    setGeneratedPw('');
    setShowPw(false);
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPwError('');
    setPwSuccess(false);
  };

  const handleToggleRole = (userId: string, newRole: 'gerente' | 'empleado') => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
  };

  const handleToggleStatus = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id !== userId) return u;
      return {
        ...u,
        status: u.status === 'active' ? 'inactive' : 'active'
      };
    }));
  };

  const handleDeleteUser = (user: UserItem) => {
    if (user.id === currentUser?.id) {
      alert('No puedes eliminar tu propio usuario');
      return;
    }
    if (confirm(`¿Eliminar al usuario ${user.name}?`)) {
      setUsers(prev => prev.filter(u => u.id !== user.id));
    }
  };

  const handleGeneratePw = () => {
    setGeneratedPw(generatePassword());
    setShowPw(true);
  };

  const handleCreateUser = () => {
    if (!newName || !newEmail || !generatedPw) {
      alert('Por favor complete todos los campos y genere una contraseña');
      return;
    }
    const newId = `U${String(users.length + 1).padStart(3, '0')}`;
    const newUser: UserItem = {
      id: newId,
      name: newName,
      email: newEmail,
      role: newRole,
      status: 'active',
      lastActivity: new Date().toISOString()
    };
    setUsers(prev => [...prev, newUser]);
    closeModal();
  };

  const handleChangePassword = () => {
    setPwError('');
    if (newPw.length < 8) {
      setPwError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('Las contraseñas no coinciden');
      return;
    }
    // Simular cambio
    setPwSuccess(true);
    setTimeout(() => {
      closeModal();
    }, 1500);
  };

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Shield size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Total Usuarios</p>
              <p className="text-xl font-bold text-slate-800">{totalUsers}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <UserCheck size={20} className="text-green-600" />
            </div>
            <div>
              <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">Usuarios Activos</p>
              <p className="text-xl font-bold text-green-700">{activeUsers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Acciones */}
      <div className="card p-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setModalType('nuevo'); setGeneratedPw(generatePassword()); setShowPw(false); }}
            className="btn-primary"
          >
            <UserPlus size={15} />
            Nuevo Usuario
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Última Actividad</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold ${
                        u.role === 'gerente' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {u.name.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-800">{u.name}</span>
                    </div>
                  </td>
                  <td className="text-[12px] text-slate-600">{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={e => handleToggleRole(u.id, e.target.value as 'gerente' | 'empleado')}
                      disabled={u.id === currentUser?.id}
                      className={`text-[11px] font-semibold px-2 py-1 rounded-full border-0 cursor-pointer ${
                        u.role === 'gerente'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <option value="gerente">Gerente</option>
                      <option value="empleado">Empleado</option>
                    </select>
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(u.id)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        u.status === 'active'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-rose-50 text-rose-600 border-rose-200'
                      }`}
                    >
                      {u.status === 'active' ? (
                        <><UserCheck size={11} /> Activo</>
                      ) : (
                        <><UserX size={11} /> Inactivo</>
                      )}
                    </button>
                  </td>
                  <td className="text-[12px] text-slate-500">{formatLastActivity(u.lastActivity)}</td>
                  <td>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => { setSelectedUser(u); setModalType('password'); }}
                        className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
                        title="Cambiar contraseña"
                      >
                        <KeyRound size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u)}
                        disabled={u.id === currentUser?.id}
                        className="p-1.5 rounded hover:bg-rose-50 text-rose-500 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nuevo Usuario */}
      {modalType === 'nuevo' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-[15px] font-bold text-slate-800">➕ Nuevo Usuario</h3>
              <button onClick={closeModal} className="p-1 rounded hover:bg-slate-100">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label>Nombre completo</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Ej: Ana Martínez"
                />
              </div>
              <div>
                <label>Correo electrónico</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  placeholder="correo@fruteria.com"
                />
              </div>
              <div>
                <label>Rol</label>
                <select value={newRole} onChange={e => setNewRole(e.target.value as 'gerente' | 'empleado')}>
                  <option value="empleado">Empleado</option>
                  <option value="gerente">Gerente</option>
                </select>
              </div>

              <div>
                <label>Contraseña inicial</label>
                <div className="flex gap-2">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={generatedPw}
                    readOnly
                    className="flex-1 font-mono"
                  />
                  <button
                    onClick={handleGeneratePw}
                    className="btn-secondary px-2"
                    title="Regenerar"
                  >
                    <RefreshCw size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="btn-secondary px-2 text-[11px]"
                  >
                    {showPw ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  ⚠️ Mostrar esta contraseña una sola vez al usuario.
                </p>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={closeModal} className="btn-secondary flex-1 justify-center">Cancelar</button>
              <button
                onClick={handleCreateUser}
                disabled={!newName || !newEmail}
                className="btn-primary flex-1 justify-center"
              >
                Registrar Usuario
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cambiar Contraseña */}
      {modalType === 'password' && selectedUser && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content max-w-md p-6" onClick={e => e.stopPropagation()}>
            {pwSuccess ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">✅</span>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">Contraseña actualizada</h3>
                <p className="text-[13px] text-slate-500">La contraseña se cambió exitosamente.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[15px] font-bold text-slate-800">🔑 Cambiar Contraseña</h3>
                  <button onClick={closeModal} className="p-1 rounded hover:bg-slate-100">
                    <X size={18} className="text-slate-500" />
                  </button>
                </div>

                <p className="text-[12px] text-slate-500 mb-4">
                  Usuario: <strong className="text-slate-800">{selectedUser.name}</strong>
                </p>

                <div className="space-y-4">
                  <div>
                    <label>Contraseña actual</label>
                    <input
                      type="password"
                      value={currentPw}
                      onChange={e => setCurrentPw(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label>Nueva contraseña (mínimo 8 caracteres)</label>
                    <input
                      type="password"
                      value={newPw}
                      onChange={e => setNewPw(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label>Confirmar nueva contraseña</label>
                    <input
                      type="password"
                      value={confirmPw}
                      onChange={e => setConfirmPw(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  {pwError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-[12px]">
                      {pwError}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-6">
                  <button onClick={closeModal} className="btn-secondary flex-1 justify-center">Cancelar</button>
                  <button
                    onClick={handleChangePassword}
                    disabled={!currentPw || !newPw || !confirmPw}
                    className="btn-primary flex-1 justify-center"
                  >
                    Actualizar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
