# La Buena Mesa · Sistema de Reservas

Proyecto completo backend + frontend + Docker para gestionar reservas de un restaurante familiar.

## Ejecución con Docker

```bash
docker compose up --build
```

- Backend (API): http://localhost:4000
- Frontend: http://localhost:5173

## Funcionalidad principal

- Gestión de mesas (CRUD): número, capacidad, ubicación.
- Gestión de clientes: registro y búsqueda.
- Gestión de reservas: crear, listar por fecha, reservas del día.
- Validaciones:
  - Sin doble reserva en mismo horario y mesa.
  - Capacidad de mesa vs número de personas.
  - Bloqueo de horarios no laborales (12:00–22:00).
- Consultas especiales:
  - Disponibilidad de mesas por fecha/hora/personas (`/api/availability`).
  - Reservas del día (`/api/reservations/today`).
  - Historial de cliente (`/api/customers/:id/history`).