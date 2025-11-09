import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:4000';

const TABS = {
  HOME: 'HOME',
  CALENDAR: 'CALENDAR',
  FORM: 'FORM',
  DASHBOARD: 'DASHBOARD',
  TABLES: 'TABLES',
  CUSTOMERS: 'CUSTOMERS'
};

function App() {
  const [activeTab, setActiveTab] = useState(TABS.HOME);

  return (
    <div className="app">
      <header className="app-hero">
        <div className="app-hero-overlay" />
        <div className="app-hero-content">
          <h1>🍽️ Restaurante La Buena Mesa</h1>
          <p>
            Gestiona reservas, mesas y clientes frecuentes en un solo lugar,
            con vista de calendario y estado del salón en tiempo real.
          </p>
          <div className="hero-actions">
            <button onClick={() => setActiveTab(TABS.FORM)}>Nueva reserva</button>
            <button className="secondary" onClick={() => setActiveTab(TABS.DASHBOARD)}>
              Ver reservas de hoy
            </button>
          </div>
        </div>
      </header>

      <nav className="tabs">
        <button
          className={activeTab === TABS.HOME ? 'active' : ''}
          onClick={() => setActiveTab(TABS.HOME)}
        >
          🏠 Inicio
        </button>
        <button
          className={activeTab === TABS.CALENDAR ? 'active' : ''}
          onClick={() => setActiveTab(TABS.CALENDAR)}
        >
          📅 Calendario
        </button>
        <button
          className={activeTab === TABS.FORM ? 'active' : ''}
          onClick={() => setActiveTab(TABS.FORM)}
        >
          📝 Nueva reserva
        </button>
        <button
          className={activeTab === TABS.DASHBOARD ? 'active' : ''}
          onClick={() => setActiveTab(TABS.DASHBOARD)}
        >
          📊 Dashboard
        </button>
        <button
          className={activeTab === TABS.TABLES ? 'active' : ''}
          onClick={() => setActiveTab(TABS.TABLES)}
        >
          🍷 Mesas
        </button>
        <button
          className={activeTab === TABS.CUSTOMERS ? 'active' : ''}
          onClick={() => setActiveTab(TABS.CUSTOMERS)}
        >
          👥 Clientes
        </button>
      </nav>

      <main className="content">
        {activeTab === TABS.HOME && <HomeView switchTab={setActiveTab} />}
        {activeTab === TABS.CALENDAR && <CalendarView />}
        {activeTab === TABS.FORM && <ReservationForm />}
        {activeTab === TABS.DASHBOARD && <Dashboard />}
        {activeTab === TABS.TABLES && <TablesManager />}
        {activeTab === TABS.CUSTOMERS && <CustomerHistory />}
      </main>
    </div>
  );
}

function HomeView({ switchTab }) {
  const today = new Date().toISOString().slice(0, 10);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadToday = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE}/api/reservations`, {
          params: { date: today }
        });
        setReservations(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadToday();
  }, [today]);

  return (
    <section className="card home-grid">
      <div className="home-block">
        <h2>Resumen del día</h2>
        {loading && <p>Cargando...</p>}
        {!loading && (
          <>
            <p className="highlight-number">
              {reservations.length} reservas para hoy
            </p>
            <p className="muted">
              Administra tu salón, revisa disponibilidad y confirma reservas
              desde el panel principal.
            </p>
            <div className="chip-row">
              <span className="chip">Horario: 12:00 – 22:00</span>
              <span className="chip">Capacidad por mesa controlada</span>
              <span className="chip">Sin dobles reservas</span>
            </div>
            <div className="home-actions">
              <button onClick={() => switchTab(TABS.FORM)}>Tomar nueva reserva</button>
              <button className="secondary" onClick={() => switchTab(TABS.CALENDAR)}>
                Ver calendario
              </button>
            </div>
          </>
        )}
      </div>
      <div className="home-block secondary-block">
        <h2>Reservas de hoy</h2>
        <ul className="list compact">
          {reservations.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.time} · Mesa {r.table?.number || r.tableId}</strong>
                <p>{r.customer?.name || 'Cliente sin nombre'} · {r.people} personas</p>
              </div>
              <span className={r.status === 'cancelled' ? 'tag cancelled' : 'tag confirmed'}>
                {r.status === 'cancelled' ? 'Cancelada' : 'Confirmada'}
              </span>
            </li>
          ))}
          {reservations.length === 0 && !loading && (
            <p className="muted">Todavía no hay reservas para hoy.</p>
          )}
        </ul>
      </div>
    </section>
  );
}

function CalendarView() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadReservations = async (selectedDate) => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get(`${API_BASE}/api/reservations`, {
        params: { date: selectedDate }
      });
      setReservations(res.data);
    } catch (err) {
      console.error(err);
      setError('No se pudieron cargar las reservas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations(date);
  }, [date]);

  return (
    <section className="card">
      <h2>📅 Calendario de reservas</h2>
      <p className="muted">
        Selecciona una fecha para ver qué mesas y horarios ya están ocupados en el restaurante.
      </p>
      <div className="row">
        <label>
          Fecha:
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <button onClick={() => loadReservations(date)}>Actualizar</button>
      </div>

      {loading && <p>Cargando reservas...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && reservations.length === 0 && !error && (
        <p>No hay reservas para esta fecha.</p>
      )}

      <ul className="timeline">
        {reservations
          .slice()
          .sort((a, b) => a.time.localeCompare(b.time))
          .map((r) => (
            <li key={r.id} className="timeline-item">
              <div className="timeline-time">{r.time}</div>
              <div className="timeline-card">
                <strong>Mesa {r.table?.number || r.tableId}</strong>
                <p>
                  {r.customer?.name || 'Cliente'} · {r.people} personas
                </p>
                <span
                  className={r.status === 'cancelled' ? 'tag cancelled' : 'tag confirmed'}
                >
                  {r.status === 'cancelled' ? 'Cancelada' : 'Confirmada'}
                </span>
              </div>
            </li>
          ))}
      </ul>
    </section>
  );
}

function ReservationForm() {
  const [customers, setCustomers] = useState([]);
  const [tables, setTables] = useState([]);
  const [availableTables, setAvailableTables] = useState([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('19:00');
  const [people, setPeople] = useState(2);
  const [customerId, setCustomerId] = useState('');
  const [tableId, setTableId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const loadInitialData = async () => {
    try {
      const [cRes, tRes] = await Promise.all([
        axios.get(`${API_BASE}/api/customers`),
        axios.get(`${API_BASE}/api/tables`)
      ]);
      setCustomers(cRes.data);
      setTables(tRes.data);
    } catch (err) {
      console.error(err);
      setError('Error cargando clientes o mesas');
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const updateAvailability = async (d, t, p) => {
    try {
      const res = await axios.get(`${API_BASE}/api/availability`, {
        params: { date: d, time: t, people: p }
      });
      setAvailableTables(res.data);
    } catch (err) {
      console.error(err);
      // no rompemos el formulario si falla, solo no mostramos disponibilidad
    }
  };

  useEffect(() => {
    updateAvailability(date, time, people);
  }, [date, time, people]);

  const handleCreateCustomer = async () => {
    if (!newCustomerName.trim()) {
      setError('Nombre de cliente obligatorio');
      return;
    }
    setError('');
    try {
      const res = await axios.post(`${API_BASE}/api/customers`, {
        name: newCustomerName,
        phone: newCustomerPhone
      });
      setCustomers((prev) => [...prev, res.data]);
      setCustomerId(res.data.id);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setSuccess('Cliente creado y seleccionado');
    } catch (err) {
      console.error(err);
      setError('Error al crear cliente');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!customerId) {
      setError('Selecciona (o crea) un cliente');
      return;
    }
    if (!tableId) {
      setError('Selecciona una mesa');
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE}/api/reservations`, {
        customerId,
        tableId,
        date,
        time,
        people
      });
      setSuccess(`Reserva creada correctamente para ${res.data.customer?.name || 'cliente'} a las ${res.data.time}`);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Error al crear la reserva';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const isTableAvailable = (id) =>
    availableTables.some((t) => t.id === id);

  return (
    <section className="card">
      <h2>📝 Tomar nueva reserva</h2>
      <p className="muted">
        Selecciona fecha, hora, número de personas y mesa. El sistema valida
        capacidad, horarios y evita dobles reservas automáticamente.
      </p>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field-group">
          <h3>Datos de la reserva</h3>
          <div className="row">
            <label>
              Fecha:
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Hora:
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                min="12:00"
                max="22:00"
              />
            </label>
            <label>
              Número de personas:
              <input
                type="number"
                min="1"
                value={people}
                onChange={(e) => setPeople(Number(e.target.value))}
              />
            </label>
            <label>
              Mesa:
              <select
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
              >
                <option value="">-- Selecciona mesa --</option>
                {tables.map((t) => {
                  const available = isTableAvailable(t.id);
                  return (
                    <option key={t.id} value={t.id}>
                      {t.number} — {t.capacity} personas ({t.location})
                      {!available && ' · No disponible a esa hora'}
                    </option>
                  );
                })}
              </select>
            </label>
          </div>
          <div className="availability-box">
            <h4>Mesas disponibles según criterios</h4>
            {availableTables.length === 0 ? (
              <p className="muted">
                No hay mesas disponibles con esa configuración. Prueba otro horario
                o reduce el número de personas.
              </p>
            ) : (
              <div className="chip-row">
                {availableTables.map((t) => (
                  <span key={t.id} className="chip positive">
                    {t.number} · {t.capacity} personas · {t.location}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="field-group">
          <h3>Cliente</h3>
          <label>
            Seleccionar cliente:
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">-- Selecciona cliente --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone || 'sin teléfono'})
                </option>
              ))}
            </select>
          </label>

          <p className="muted">O crea un cliente rápido:</p>
          <div className="row">
            <input
              type="text"
              placeholder="Nombre del cliente"
              value={newCustomerName}
              onChange={(e) => setNewCustomerName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Teléfono"
              value={newCustomerPhone}
              onChange={(e) => setNewCustomerPhone(e.target.value)}
            />
            <button type="button" onClick={handleCreateCustomer}>
              Crear cliente
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creando reserva...' : 'Guardar reserva'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
    </section>
  );
}

function Dashboard() {
  const [todayReservations, setTodayReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [hasRecent, setHasRecent] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [resToday, resTables] = await Promise.all([
        axios.get(`${API_BASE}/api/reservations/today`),
        axios.get(`${API_BASE}/api/tables`)
      ]);
      const todayData = resToday.data;
      setTodayReservations(todayData);
      setTables(resTables.data);
      setLastUpdated(new Date());

      const now = Date.now();
      const recent = todayData.some(r => {
        if (!r.createdAt) return false;
        const created = new Date(r.createdAt).getTime();
        return now - created < 5 * 60 * 1000; // últimos 5 minutos
      });
      setHasRecent(recent);
    } catch (err) {
      console.error(err);
      setError('Error cargando datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 15000); // refresco cada 15s
    return () => clearInterval(interval);
  }, []);

  const occupiedTableIds = new Set(
    todayReservations.filter(r => r.status !== 'cancelled').map(r => r.tableId)
  );

  const totalTables = tables.length;
  const occupied = occupiedTableIds.size;
  const free = totalTables - occupied;

  return (
    <section className="card">
      <h2>📊 Dashboard del salón</h2>
      <p className="muted">
        Visualiza en tiempo casi real las reservas del día, mesas ocupadas y
        disponibilidad del restaurante.
      </p>

      <div className="dashboard-header-row">
        <button onClick={loadData}>Refrescar ahora</button>
        {lastUpdated && (
          <span className="muted small">
            Última actualización:{' '}
            {lastUpdated.toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        )}
      </div>

      {loading && <p>Cargando...</p>}
      {error && <p className="error">{error}</p>}

      {hasRecent && !error && (
        <div className="toast">
          🔔 Nueva reserva registrada en los últimos minutos.
        </div>
      )}

      <div className="dashboard-grid">
        <div className="stat">
          <span className="stat-number">{todayReservations.length}</span>
          <span className="stat-label">Reservas de hoy</span>
        </div>
        <div className="stat">
          <span className="stat-number">{occupied}</span>
          <span className="stat-label">Mesas ocupadas</span>
        </div>
        <div className="stat">
          <span className="stat-number">{free < 0 ? 0 : free}</span>
          <span className="stat-label">Mesas disponibles</span>
        </div>
      </div>

      <h3>Detalle de reservas del día</h3>
      <ul className="list">
        {todayReservations.map((r) => (
          <li key={r.id}>
            <div>
              <strong>{r.time} · Mesa {r.table?.number || r.tableId}</strong>
              <p>
                {r.customer?.name || 'Cliente'} · {r.people} personas
              </p>
            </div>
            <span
              className={r.status === 'cancelled' ? 'tag cancelled' : 'tag confirmed'}
            >
              {r.status === 'cancelled' ? 'Cancelada' : 'Confirmada'}
            </span>
          </li>
        ))}
        {todayReservations.length === 0 && !error && (
          <p>No hay reservas para hoy.</p>
        )}
      </ul>
    </section>
  );
}

function TablesManager() {
  const [tables, setTables] = useState([]);
  const [number, setNumber] = useState('');
  const [capacity, setCapacity] = useState(2);
  const [location, setLocation] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editNumber, setEditNumber] = useState('');
  const [editCapacity, setEditCapacity] = useState(2);
  const [editLocation, setEditLocation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadTables = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/tables`);
      setTables(res.data);
    } catch (err) {
      console.error(err);
      setError('Error al cargar mesas');
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!number.trim()) {
      setError('El número de mesa es obligatorio');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/api/tables`, {
        number,
        capacity,
        location
      });
      setTables((prev) => [...prev, res.data]);
      setNumber('');
      setCapacity(2);
      setLocation('');
      setSuccess('Mesa creada correctamente');
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Error al crear mesa';
      setError(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta mesa?')) return;
    try {
      await axios.delete(`${API_BASE}/api/tables/${id}`);
      setTables(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
      setError('Error al eliminar la mesa');
    }
  };

  const startEdit = (table) => {
    setEditingId(table.id);
    setEditNumber(table.number);
    setEditCapacity(table.capacity);
    setEditLocation(table.location);
    setSuccess('');
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async () => {
    try {
      const res = await axios.put(`${API_BASE}/api/tables/${editingId}`, {
        number: editNumber,
        capacity: editCapacity,
        location: editLocation
      });
      setTables(prev =>
        prev.map(t => (t.id === editingId ? res.data : t))
      );
      setEditingId(null);
      setSuccess('Mesa actualizada correctamente');
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'Error al actualizar mesa';
      setError(msg);
    }
  };

  return (
    <section className="card">
      <h2>🍷 Gestión de mesas</h2>
      <p className="muted">
        Administra las mesas del restaurante: agrega nuevas, actualiza su capacidad
        o ubicación, y elimina las que ya no existan.
      </p>

      <form className="form" onSubmit={handleSubmit}>
        <div className="row">
          <input
            type="text"
            placeholder="Número / código de mesa (ej. M4)"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
          />
          <input
            type="number"
            min="1"
            placeholder="Capacidad"
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
          />
          <input
            type="text"
            placeholder="Ubicación (ej. Terraza, Ventana)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <button type="submit">Agregar mesa</button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      <h3>Mesas registradas</h3>
      <ul className="list">
        {tables.map((t) => (
          <li key={t.id} className="table-item">
            {editingId === t.id ? (
              <div className="edit-row">
                <input
                  type="text"
                  value={editNumber}
                  onChange={(e) => setEditNumber(e.target.value)}
                />
                <input
                  type="number"
                  min="1"
                  value={editCapacity}
                  onChange={(e) => setEditCapacity(Number(e.target.value))}
                />
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                />
                <button type="button" onClick={saveEdit}>
                  Guardar
                </button>
                <button type="button" className="secondary" onClick={cancelEdit}>
                  Cancelar
                </button>
              </div>
            ) : (
              <>
                <div>
                  <strong>{t.number}</strong>
                  <p>Capacidad: {t.capacity} — Ubicación: {t.location}</p>
                </div>
                <div className="row">
                  <button type="button" onClick={() => startEdit(t)}>
                    Editar
                  </button>
                  <button type="button" className="danger" onClick={() => handleDelete(t.id)}>
                    Eliminar
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
        {tables.length === 0 && !error && <p>No hay mesas registradas.</p>}
      </ul>
    </section>
  );
}

function CustomerHistory() {
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    setError('');
    try {
      const res = await axios.get(`${API_BASE}/api/customers`, {
        params: { q: query }
      });
      setCustomers(res.data);
      setSelectedCustomer(null);
      setHistory([]);
    } catch (err) {
      console.error(err);
      setError('Error al buscar clientes');
    }
  };

  const loadHistory = async (customer) => {
    try {
      const res = await axios.get(`${API_BASE}/api/customers/${customer.id}/history`);
      setSelectedCustomer(res.data.customer);
      setHistory(res.data.reservations);
    } catch (err) {
      console.error(err);
      setError('Error al cargar historial');
    }
  };

  return (
    <section className="card">
      <h2>👥 Historial de clientes frecuentes</h2>
      <p className="muted">
        Busca clientes por nombre, teléfono o correo y visualiza todas las reservas
        que han realizado en el restaurante.
      </p>
      <div className="row">
        <input
          type="text"
          placeholder="Buscar por nombre, teléfono o correo"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button onClick={handleSearch}>Buscar</button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="columns">
        <div>
          <h3>Resultados de búsqueda</h3>
          <ul className="list">
            {customers.map((c) => (
              <li key={c.id} onClick={() => loadHistory(c)} className="clickable">
                <strong>{c.name}</strong>
                <p>{c.phone} {c.email && `· ${c.email}`}</p>
              </li>
            ))}
            {customers.length === 0 && !error && <p>Sin resultados.</p>}
          </ul>
        </div>

        <div>
          <h3>Historial del cliente</h3>
          {!selectedCustomer && <p>Selecciona un cliente para ver su historial.</p>}
          {selectedCustomer && (
            <>
              <p>
                <strong>{selectedCustomer.name}</strong><br />
                {selectedCustomer.phone} {selectedCustomer.email && `· ${selectedCustomer.email}`}
              </p>
              <ul className="list">
                {history.map((r) => (
                  <li key={r.id}>
                    <strong>{r.date} {r.time}</strong>
                    <p>Mesa {r.tableId} — Personas: {r.people}</p>
                    <span
                      className={r.status === 'cancelled' ? 'tag cancelled' : 'tag confirmed'}
                    >
                      {r.status === 'cancelled' ? 'Cancelada' : 'Confirmada'}
                    </span>
                  </li>
                ))}
                {history.length === 0 && !error && (
                  <p>Este cliente aún no tiene reservas.</p>
                )}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default App;