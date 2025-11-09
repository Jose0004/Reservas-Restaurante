const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dayjs = require('dayjs');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// =====================
//   Datos EN MEMORIA
// =====================
let tables = [
  { id: 1, number: 'M1', capacity: 2, location: 'Ventana' },
  { id: 2, number: 'M2', capacity: 4, location: 'Centro' },
  { id: 3, number: 'M3', capacity: 6, location: 'Terraza' }
];

let customers = [
  { id: 1, name: 'Juan Pérez', phone: '5555-1111', email: 'juan@example.com' }
];

let reservations = [
  {
    id: 1,
    tableId: 2,
    customerId: 1,
    date: dayjs().format('YYYY-MM-DD'),
    time: '19:00',
    people: 4,
    status: 'confirmed', // confirmed | cancelled
    createdAt: dayjs().toISOString()
  }
];

let nextTableId = 4;
let nextCustomerId = 2;
let nextReservationId = 2;

const OPEN_HOUR = 12;  // 12:00
const CLOSE_HOUR = 22; // 22:00

// =====================
//   Helpers
// =====================
function isTimeInSchedule(time) {
  const [hStr, mStr] = String(time).split(':');
  const hour = Number(hStr);
  const minute = Number(mStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return false;
  return hour >= OPEN_HOUR && hour < CLOSE_HOUR;
}

function hasDoubleBooking(tableId, date, time, ignoreId = null) {
  return reservations.some(r =>
    r.tableId === tableId &&
    r.date === date &&
    r.time === time &&
    r.status !== 'cancelled' &&
    r.id !== ignoreId
  );
}

function isValidDate(date) {
  return dayjs(date, 'YYYY-MM-DD', true).isValid();
}

// =====================
//   Ruta raíz
// =====================
app.get('/', (req, res) => {
  res.json({
    message: 'API de Reservas de Restaurante',
    endpoints: [
      '/api/tables',
      '/api/customers',
      '/api/reservations',
      '/api/availability',
      '/api/reservations/today'
    ]
  });
});

// =====================
//   MESAS (CRUD)
// =====================
app.get('/api/tables', (req, res) => {
  res.json(tables);
});

app.get('/api/tables/:id', (req, res) => {
  const id = Number(req.params.id);
  const table = tables.find(t => t.id === id);
  if (!table) return res.status(404).json({ message: 'Mesa no encontrada' });
  res.json(table);
});

app.post('/api/tables', (req, res) => {
  const { number, capacity, location } = req.body;

  if (!number || String(number).trim() === '') {
    return res.status(400).json({ message: 'El número de mesa es obligatorio' });
  }

  const numericCapacity = Number(capacity);
  if (Number.isNaN(numericCapacity) || numericCapacity <= 0) {
    return res.status(400).json({ message: 'La capacidad debe ser un número mayor que 0' });
  }

  const newTable = {
    id: nextTableId++,
    number: String(number).trim(),
    capacity: numericCapacity,
    location: (location || 'Sin ubicación').trim()
  };

  tables.push(newTable);
  res.status(201).json(newTable);
});

app.put('/api/tables/:id', (req, res) => {
  const id = Number(req.params.id);
  const table = tables.find(t => t.id === id);
  if (!table) return res.status(404).json({ message: 'Mesa no encontrada' });

  const { number, capacity, location } = req.body;

  if (!number || String(number).trim() === '') {
    return res.status(400).json({ message: 'El número de mesa es obligatorio' });
  }

  const numericCapacity = Number(capacity);
  if (Number.isNaN(numericCapacity) || numericCapacity <= 0) {
    return res.status(400).json({ message: 'La capacidad debe ser un número mayor que 0' });
  }

  table.number = String(number).trim();
  table.capacity = numericCapacity;
  table.location = (location || 'Sin ubicación').trim();

  res.json(table);
});

app.delete('/api/tables/:id', (req, res) => {
  const id = Number(req.params.id);
  const exists = tables.some(t => t.id === id);
  if (!exists) {
    return res.status(404).json({ message: 'Mesa no encontrada' });
  }
  tables = tables.filter(t => t.id !== id);
  res.status(204).send();
});

// =====================
//   CLIENTES
// =====================
app.get('/api/customers', (req, res) => {
  const { q } = req.query;
  if (q) {
    const query = String(q).toLowerCase();
    const filtered = customers.filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query) ||
      (c.email || '').toLowerCase().includes(query)
    );
    return res.json(filtered);
  }
  res.json(customers);
});

app.post('/api/customers', (req, res) => {
  const { name, phone, email } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ message: 'El nombre del cliente es obligatorio' });
  }

  const newCustomer = {
    id: nextCustomerId++,
    name: name.trim(),
    phone: (phone || '').trim(),
    email: (email || '').trim()
  };

  customers.push(newCustomer);
  res.status(201).json(newCustomer);
});

app.get('/api/customers/:id/history', (req, res) => {
  const id = Number(req.params.id);
  const customer = customers.find(c => c.id === id);
  if (!customer) {
    return res.status(404).json({ message: 'Cliente no encontrado' });
  }
  const history = reservations.filter(r => r.customerId === id);
  res.json({ customer, reservations: history });
});

// =====================
//   RESERVAS
// =====================

// Lista general (con filtro opcional por fecha)
app.get('/api/reservations', (req, res) => {
  const { date } = req.query;
  let result = reservations;

  if (date) {
    result = result.filter(r => r.date === date);
  }

  const enriched = result.map(r => ({
    ...r,
    table: tables.find(t => t.id === r.tableId) || null,
    customer: customers.find(c => c.id === r.customerId) || null
  }));

  res.json(enriched);
});

// Reservas del día
app.get('/api/reservations/today', (req, res) => {
  const today = dayjs().format('YYYY-MM-DD');
  const todayReservations = reservations.filter(r => r.date === today);

  const enriched = todayReservations.map(r => ({
    ...r,
    table: tables.find(t => t.id === r.tableId) || null,
    customer: customers.find(c => c.id === r.customerId) || null
  }));

  res.json(enriched);
});

// Crear reserva
app.post('/api/reservations', (req, res) => {
  const { tableId, customerId, date, time, people } = req.body;

  const table = tables.find(t => t.id === Number(tableId));
  if (!table) {
    return res.status(400).json({ message: 'Mesa inválida' });
  }

  const customer = customers.find(c => c.id === Number(customerId));
  if (!customer) {
    return res.status(400).json({ message: 'Cliente inválido' });
  }

  if (!date || !isValidDate(date)) {
    return res.status(400).json({ message: 'Fecha inválida, use formato YYYY-MM-DD' });
  }

  if (!time || !isTimeInSchedule(time)) {
    return res.status(400).json({ message: 'Hora fuera del horario laboral (12:00 a 22:00)' });
  }

  const numericPeople = Number(people);
  if (Number.isNaN(numericPeople) || numericPeople <= 0) {
    return res.status(400).json({ message: 'Número de personas inválido' });
  }

  if (numericPeople > table.capacity) {
    return res.status(400).json({ message: 'La mesa no tiene capacidad suficiente' });
  }

  if (hasDoubleBooking(table.id, date, time)) {
    return res.status(400).json({ message: 'La mesa ya tiene una reserva en esa fecha y hora' });
  }

  const reservation = {
    id: nextReservationId++,
    tableId: table.id,
    customerId: customer.id,
    date,
    time,
    people: numericPeople,
    status: 'confirmed',
    createdAt: dayjs().toISOString()
  };

  reservations.push(reservation);

  res.status(201).json({
    ...reservation,
    table,
    customer
  });
});

// =====================
//   DISPONIBILIDAD
// =====================
app.get('/api/availability', (req, res) => {
  const { date, time, people } = req.query;

  if (!date || !isValidDate(date)) {
    return res.status(400).json({ message: 'Fecha inválida, use formato YYYY-MM-DD' });
  }

  if (!time || !isTimeInSchedule(time)) {
    return res.status(400).json({ message: 'Hora fuera del horario laboral (12:00 a 22:00)' });
  }

  const numericPeople = Number(people || 1);

  const availableTables = tables.filter(table => {
    if (numericPeople > table.capacity) return false;
    const booked = hasDoubleBooking(table.id, date, time);
    return !booked;
  });

  res.json(availableTables);
});

// =====================
//   Arrancar servidor
// =====================
app.listen(PORT, () => {
  console.log(`API de reservas escuchando en http://localhost:${PORT}`);
});