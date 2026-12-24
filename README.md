# Serena

Sistema web para lodges: **sitio público con reservas**, **panel de operación** (rack, excursiones, mesa y cuentas) y **agente de WhatsApp**.

**Estado:** prototipo visual terminado · sistema en diseño, todavía sin construir · **Actualizado:** 2026-12-24

![Portada de Serena](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Documentación

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Prototipo](docs/PROTOTIPO.md): cómo abrirlo, manual de uso y créditos

## Qué resuelve

La habitación, la lancha y la cena se coordinan en tres cuadernos distintos, y un cambio en uno no llega a los otros.

**La regla que no se puede romper:** una habitación no se vende dos veces la misma noche, y una excursión no supera el cupo de la embarcación.

## Pilares

1. **La estadía es el centro.** Habitación, excursiones, restricciones de comida y consumos cuelgan de ella.
2. **El cupo es dinámico.** Si el parque o el clima lo reducen, el sistema deja de vender.
3. **Funciona con internet lento.** En las islas la conexión no es estable: páginas livianas y reintentos seguros.
4. **Listo para más de un cliente.** Toda tabla de negocio lleva `negocio_id`. Aunque se empiece con un solo lodge, queda listo para vender el mismo sistema a otro.
5. **Nada se borra.** Los registros se desactivan o se anulan con motivo. La excepción es el derecho de eliminación de datos personales, que se anonimizan.

## Arquitectura

```mermaid
flowchart LR
  subgraph Personas
    P0["Huésped"]
    U0["Recepción"]
    U1["Guía"]
    U2["Cocina"]
    U3["Gerencia"]
    W["Usuario de WhatsApp"]
  end
  subgraph Vercel["Vercel · Next.js"]
    SITIO["Sitio público<br/>Server Components"]
    PROXY["proxy.ts<br/>sesión y CSP"]
    PANEL["Panel privado<br/>TanStack Query"]
  end
  subgraph Supabase
    AUTH["Auth<br/>sesión y dos pasos"]
    DB[("PostgreSQL<br/>RLS, vistas web_*, funciones")]
    ST["Storage"]
    RTM["Realtime"]
    EFC["Edge Function<br/>solicitudes-web"]
    EFW["Edge Function<br/>whatsapp-webhook"]
    EFN["Edge Function<br/>enviar-avisos"]
    CRON["pg_cron"]
  end
  subgraph Terceros
    META["WhatsApp Cloud API"]
    RES["Resend"]
    TS["Turnstile"]
  end
  P0 --> SITIO
  U0 --> PROXY
  U1 --> PROXY
  U2 --> PROXY
  U3 --> PROXY
  W --> META --> EFW --> DB
  EFW --> META
  SITIO -->|solo vistas web_*| DB
  SITIO --> EFC --> DB
  EFC -->|verifica| TS
  PROXY --> PANEL
  PANEL --> AUTH
  PANEL -->|RLS y funciones| DB
  PANEL --> ST
  DB --> RTM --> PANEL
  CRON --> EFN
  DB --> EFN
  EFN --> META
  EFN --> RES
```

### Cómo se conecta cada pieza

| De | A | Por dónde | Protección |
|---|---|---|---|
| Sitio público | PostgreSQL | Vistas `web_*`, solo lectura | Sin costos ni datos personales |
| Sitio público | Edge Function `solicitudes-web` | Server Action: reservas, contactos y enlaces seguros | Turnstile, límite por IP y tokens que vencen |
| Panel | PostgreSQL | `supabase-js` con la sesión del usuario | RLS por negocio y por rol |
| Panel | Funciones SQL | `rpc()` | Validan rol, reglas y dejan auditoría |
| PostgreSQL | Panel | Realtime | Respeta las mismas políticas RLS |
| WhatsApp | Edge Function `whatsapp-webhook` | Webhook de Meta | Firma HMAC verificada |
| PostgreSQL | Edge Function `enviar-avisos` | Cola en tabla y `pg_cron` | Secreto en Vault; un aviso no se envía dos veces |
| GitHub | Vercel y Supabase | Integración continua | Migraciones versionadas; nada a mano en producción |

El rack y los cupos usan **Supabase Realtime**. Las operaciones llevan una clave única para que un reintento por mala conexión no duplique la reserva.

### Flujo principal

```mermaid
sequenceDiagram
  actor A as Huésped
  participant N as Next.js
  participant B as PostgreSQL
  participant E as enviar-avisos
  participant C as WhatsApp o correo
  A->>N: elige fechas y habitación
  N->>N: valida los datos con Zod
  N->>B: reservar_estadia()
  B->>B: revisa permisos y reglas
  alt No cumple la regla
    B-->>N: error controlado
    N-->>A: explica qué pasó y ofrece otra opción
  else Todo correcto
    B-->>N: resultado
    Note over B: guarda y audita
    B->>E: aviso pendiente en la cola
    E->>C: envía una sola vez
  end
  Note over A,C: el rack bloquea esas noches · confirmación y coordinación de llegada
```

## Tecnologías

| Necesidad | Herramienta | Por qué |
|---|---|---|
| Sitio y panel | Next.js + TypeScript | Un solo lenguaje, buen SEO y vista previa al compartir por WhatsApp |
| Estilos | Tailwind CSS + shadcn/ui | Los colores del prototipo pasan a variables del tema |
| Datos en el panel | supabase-js + TanStack Query | Caché, reintentos y estados de carga |
| Formularios | React Hook Form + Zod | La misma validación en el navegador y en el servidor |
| Base de datos | PostgreSQL en Supabase | Permisos por fila y restricciones que impiden cruces |
| Archivos | Supabase Storage | Buckets públicos y privados con enlaces temporales |
| Tareas | pg_cron + Edge Functions | Avisos y limpieza sin un servidor propio |
| Correo | Resend | Avisos y recuperación de contraseña |
| WhatsApp | WhatsApp Business Cloud API | Canal oficial; menú y palabras clave, sin IA al inicio |
| Pruebas | Node test, pgTAP y Playwright | Cálculos, permisos y flujos completos |

Se usan las mismas versiones mayores que GymOS para compartir código y no mantener dos formas de hacer lo mismo.

### Qué se reutiliza de GymOS

- Migración base: perfiles, permisos por rol, auditoría, consentimientos y límites de peticiones.
- `src/proxy.ts`: sesión, cabeceras y CSP con nonce.
- Acceso: bloqueo tras 3 intentos, dos pasos (TOTP) y recuperación de contraseña.
- Formulario de contacto con Turnstile y consentimiento.
- Agente de WhatsApp: `supabase/functions/_shared/agente.ts` y el webhook con firma verificada.
- Integración continua: lint, formato, tipos, build y auditoría de dependencias.

## Módulos

| Módulo | Qué hace | Fase |
|---|---|---|
| Habitaciones y tarifas | Tipos, temporadas y mínimo de noches | MVP |
| Rack y reservas | Libre, reservada, ocupada o bloqueada | MVP |
| Excursiones | Salidas, cupo, guía y lista de espera | MVP |
| La mesa | Cubiertos calculados desde la ocupación | MVP |
| Cuenta del huésped | Habitación, excursiones y consumos | MVP |
| Limpieza | Turnos entre salida y llegada | Fase 2 |
| Pago en línea | Anticipo con pasarela | Fase 2 |
| Canales de venta | Sincronizar con agencias en línea | Futuro |

## Roles

| Rol | Alcance |
|---|---|
| **Huésped** | Consulta fechas y reserva, sin cuenta. |
| **Recepción** | Rack, llegadas, salidas y cuentas. |
| **Guía** | Lista de su salida del día. |
| **Cocina** | Cubiertos y restricciones por turno, sin datos de contacto. |
| **Gerencia** | Tarifas, cupos, usuarios y reportes. |

## Modelo de datos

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

Las tablas comunes (perfiles, auditoría, consentimientos y conversaciones) y el detalle de campos están en [Base de datos](docs/BASE-DE-DATOS.md).

### Estados de `reservas`

```mermaid
stateDiagram-v2
  [*] --> pendiente
  pendiente --> confirmada : anticipo o aprobación
  confirmada --> en_casa : llegada
  en_casa --> finalizada : cuenta cerrada
  pendiente --> cancelada
  confirmada --> cancelada
  finalizada --> [*]
```

## Seguridad y datos personales

**Acceso**
- Tres capas: `proxy.ts`, verificación en el servidor y RLS.
- Sin registro público: los usuarios entran por invitación. Bloqueo de 15 minutos tras 3 intentos y dos pasos para gerencia.
- Los secretos viven en Vercel y en Supabase, nunca en el repositorio ni en el navegador.

**Datos personales**
- Las restricciones de comida pueden revelar datos de salud o religión: solo las ve cocina, sin contacto, y se borran al terminar la estadía.
- No se guardan copias de pasaportes en la versión 1. Hay que confirmar con el lodge qué registro de huéspedes le exige la autoridad de turismo.
- Los huéspedes pueden venir de la Unión Europea: conviene revisar si aplica su normativa de datos.
- Nunca se guardan números de tarjeta: el pago lo procesa la pasarela.
- Consentimiento separado por finalidad y sin marcar por defecto, según la Ley Orgánica de Protección de Datos Personales.

Esto es una guía técnica, no asesoría legal.

## Ambientes y costos

| Servicio | Al inicio | Con cliente |
|---|---|---|
| Vercel | Hobby, solo para demostraciones | Pro, porque Hobby no admite uso comercial |
| Supabase | Local con Docker; nube gratis para la demo | Pro, desde $25 al mes |
| Resend | Plan gratuito | Según volumen |
| WhatsApp | Número de prueba de Meta | Meta cobra por mensaje; lo paga el lodge |
| Dominio | Subdominio de Vercel | A nombre del lodge |

- **Supabase gratis permite 2 proyectos activos por cuenta y pausa los que pasan una semana sin uso.** Por eso se desarrolla en local y solo se sube a la nube el que se va a mostrar o vender. [Precios](https://supabase.com/pricing)
- **Desde el 1 de octubre de 2026, Meta también cobra las respuestas dentro de la ventana de 24 horas.** El agente debe responder en pocos mensajes y hay que incluir ese costo en la propuesta. [Precios de WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

Precios revisados el 2026-12-24; confírmalos antes de cotizar.

## Estructura prevista

```text
src/
  app/(sitio)/            Sitio público
  app/panel/(privado)/    Panel, una carpeta por módulo
  components/             Interfaz compartida
  lib/                    Validaciones, fechas, dinero y clientes de Supabase
  proxy.ts                Sesión y cabeceras
supabase/
  migrations/             Cambios de la base, versionados
  functions/              solicitudes-web · whatsapp-webhook · enviar-avisos
  tests/                  Pruebas de permisos y reglas
docs/                     Esta documentación
```

Hoy la raíz contiene el prototipo. En la S0 se mueve a `docs/prototipo/` y queda como guía visual, igual que en GymOS.

## Plan de construcción

| Fase | Entrega | Se da por terminada cuando |
|---|---|---|
| S0 · Cimientos | Next.js, Supabase local, migración base, CI y cabeceras de seguridad | El proyecto compila y las políticas RLS pasan sus pruebas |
| S1 · Acceso | Login, dos pasos, roles, invitación de usuarios y auditoría | Un rol sin permiso no entra ni por la API |
| S2 · Sitio y tarifas | Habitaciones, temporadas, español e inglés | El precio cambia según la fecha |
| S3 · Rack y reservas | Disponibilidad, reserva y bloqueos | La misma noche no se vende dos veces |
| S4 · Excursiones | Salidas, cupo y lista de espera | El cupo no se supera ni con dos reservas a la vez |
| S5 · La mesa y la cuenta | Cubiertos, restricciones, cargos y cierre | La cuenta cuadra con lo consumido |
| S6 · WhatsApp y avisos | Agente, llegada y cambios | Un reintento no duplica la reserva |
| S7 · Cierre | Pruebas completas, OWASP ZAP, accesibilidad, respaldo y manuales | Restaurar un respaldo funciona |

Las fechas se definen cuando un cliente confirme. Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
