# Base de datos de Serena

Diseño propuesto para PostgreSQL en Supabase. Todavía no hay migraciones. Vuelve al [README](../README.md).

## Convenciones

- Llave primaria `uuid default gen_random_uuid()`.
- `negocio_id uuid not null` en toda tabla de negocio. En las tablas de abajo no se repite.
- Dinero en `numeric(10,2)`; momentos en `timestamptz`; días en `date`. Zona horaria del negocio: `Pacific/Galapagos`, una hora menos que Quito.
- Nombres en español y `snake_case`.
- Los catálogos usan `activo`; los movimientos usan `anulado`, `motivo_anulacion`, `anulado_por` y `anulado_en`.
- El precio se copia al registrar la operación, para que un cambio de tarifa no altere el historial.

## Tablas comunes

| Tabla | Contenido |
|---|---|
| **whatsapp_numeros / ia_configuracion** | Un número por negocio e IA apagada; definición en Seguridad §2 e IA |
| **negocios** | nombre, slug, logo_url, colores, direccion, whatsapp, correo, razon_social, ruc, zona_horaria, activo |
| **modulos / negocio_modulos** | Módulos contratados por cada negocio |
| **perfiles** | id (= auth.users.id), negocio_id, nombre, rol, activo |
| **horario_atencion / excepciones_horario** | Horario semanal, feriados y cierres |
| **contactos** | nombre, celular, interes, mensaje, consentimiento_id, estado |
| **consentimientos** | titular, finalidad, version_politica, aceptado_en, retirado_en |
| **auditoria** | usuario_id, accion, tabla, registro_id, detalle jsonb, creado_en — **solo insert, desde funciones**; definición en Seguridad §4 |
| **intentos_login / limites_peticiones** | Bloqueo de acceso y límites de uso |
| **avisos** | tipo, canal, destinatario, datos, clave_unica, estado, intentos, enviado_en |
| **conversaciones / mensajes** | Historial del agente y estado `bot` o `humano`; `wa_message_id` único |

## Tablas propias

| Tabla | Campos principales |
|---|---|
| **tipos_habitacion** | nombre, capacidad, descripcion |
| **habitaciones** | tipo_id, codigo, activo |
| **tarifas** | tipo_id, temporada daterange, precio_noche, noches_minimas |
| **huespedes** | nombre, correo, celular, pais, consentimiento_id |
| **reservas** | habitacion_id, huesped_id, noches daterange, personas, total, estado (`pendiente` / `confirmada` / `en_casa` / `finalizada` / `cancelada`), origen |
| **bloqueos** | habitacion_id, noches daterange, motivo |
| **excursiones** | nombre, precio, duracion_min, requisitos |
| **salidas** | excursion_id, inicia_en, cupo, ocupados, guia_id, estado |
| **salida_huespedes** | salida_id, reserva_id, plazas, estado (`confirmada` / `espera` / `cancelada`) |
| **turnos_mesa** | fecha, turno, capacidad |
| **restricciones** | reserva_id, detalle, turno — **se borra tras la estadía** |
| **cargos** | reserva_id, concepto, monto, creado_por, anulado, motivo_anulacion |
| **pagos** | reserva_id, monto, metodo_pago, referencia_externa |

## Relaciones

```mermaid
erDiagram
  negocios ||--o{ tipos_habitacion : ofrece
  tipos_habitacion ||--|{ habitaciones : agrupa
  tipos_habitacion ||--o{ tarifas : cuesta
  habitaciones ||--o{ reservas : ocupa
  huespedes ||--o{ reservas : hace
  habitaciones ||--o{ bloqueos : cierra
  excursiones ||--o{ salidas : programa
  salidas ||--o{ salida_huespedes : lleva
  reservas ||--o{ salida_huespedes : suma
  reservas ||--o{ restricciones : avisa
  reservas ||--o{ cargos : acumula
  reservas ||--o{ pagos : abona
  negocios ||--o{ turnos_mesa : sirve
```

## La regla principal, en la base

> Una habitación no se vende dos veces la misma noche, y una excursión no supera el cupo de la embarcación.

Las restricciones de abajo necesitan la extensión `btree_gist`:

```sql
create extension if not exists btree_gist;

-- [entrada, salida): quien sale el 12 deja libre la noche del 12
create table reservas (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references negocios(id),
  habitacion_id uuid not null,
  noches daterange not null check (not isempty(noches)),
  estado text not null default 'pendiente'
    check (estado in ('pendiente','confirmada','en_casa','finalizada','cancelada')),
  constraint habitacion_sin_cruce exclude using gist
    (habitacion_id with =, noches with &&) where (estado <> 'cancelada')
);

create function tomar_plazas(p_salida uuid, p_plazas int) returns boolean
language plpgsql as $$
begin
  if p_plazas <= 0 then raise exception 'Plazas no válidas'; end if;
  update salidas set ocupados = ocupados + p_plazas
  where id = p_salida and ocupados + p_plazas <= cupo;
  return found;  -- false: pasa a lista de espera
end $$;
```

La entrada y la salida del mismo día conviven, y el cupo se revisa y se toma en una sola instrucción.

## Funciones

El dinero, el stock y los cupos solo cambian mediante funciones. Cada una valida el rol, aplica la regla y escribe en `auditoria`.

| Función | Qué hace |
|---|---|
| `disponibilidad(desde, hasta, personas)` | Habitaciones libres con su tarifa por temporada |
| `reservar_estadia(datos)` | Crea la reserva; exige el mínimo de noches |
| `tomar_plazas(salida, plazas)` | Suma al cupo o deja en lista de espera |
| `ajustar_cupo(salida, cupo, motivo)` | Reduce el cupo y lista a quién hay que avisar |
| `cubiertos(fecha, turno)` | Calcula la cena desde el rack y las salidas |
| `cerrar_cuenta(reserva)` | Suma habitación, excursiones y consumos |

## Permisos (RLS)

RLS va activado en todas las tablas desde su creación. Ejemplo del patrón:

```sql
create function mi_negocio() returns uuid
language sql stable security definer set search_path = '' as $$
  select negocio_id from public.perfiles
  where id = (select auth.uid()) and activo
$$;

create function mi_rol() returns text
language sql stable security definer set search_path = '' as $$
  select rol from public.perfiles
  where id = (select auth.uid()) and activo
$$;

alter table reservas enable row level security;

create policy reservas_lectura on reservas for select
  using (negocio_id = (select mi_negocio())
         and (select mi_rol()) in ('recepcion','gerencia'));

-- Sin políticas de insert, update ni delete: solo cambian mediante funciones
```

Como en GymOS, para los roles con dos pasos estas funciones deben devolver `null` si la sesión no completó el segundo factor (`aal2`).

- Las vistas públicas `web_*` exponen solo columnas elegidas, sin costos ni datos personales.
- El usuario `anon` no lee ninguna tabla directamente.
- Toda función `security definer` fija su `search_path` y revoca `execute` a `public`.

## Tareas programadas

| Cuándo | Qué hace |
|---|---|
| Cada minuto | `enviar-avisos` toma los avisos pendientes; `clave_unica` evita duplicados |
| Cada día, 03:00 | Respaldo cifrado con `pg_dump` fuera de Supabase |
| Cada día, 04:00 | Limpieza: vencimientos, direcciones IP y datos que ya cumplieron su plazo |

## Pruebas mínimas

- Dos operaciones simultáneas no rompen la regla principal.
- Un usuario de otro negocio no lee ni modifica nada.
- Cada rol accede solo a lo que indica la tabla de roles del README.
- Una función pública con token vencido o usado no devuelve datos.
