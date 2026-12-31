# Serena

Sistema web para lodges: **sitio público con reservas**, **panel de operación** (rack, excursiones, mesa y cuentas) y **agente de WhatsApp**.

**Estado:** S0 · Cimientos en curso: Next.js y Supabase local listos, prototipo visual en `docs/prototipo/` · **Actualizado:** 2026-12-24

![Portada de Serena](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Contenido

[Qué resuelve](#qué-resuelve) · [Pilares](#pilares) · [Diseño](#diseño) · [Arquitectura](#arquitectura) · [Tecnologías](#tecnologías) · [Módulos](#módulos) · [Roles](#roles) · [Modelo de datos](#modelo-de-datos) · [Seguridad](#seguridad-y-datos-personales) · [Costos](#ambientes-y-costos) · [Plan](#plan-de-construcción)

**En archivos aparte**

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Seguridad](docs/SEGURIDAD.md): aislamiento, auditoría, respaldos e incidentes
- [Cumplimiento](docs/CUMPLIMIENTO.md): datos personales, obligaciones y lista previa a la primera venta
- [IA](docs/IA.md): qué puede hacer un modelo, qué no y qué exige activarlo
- [Contrato, borrador](docs/legal/CONTRATO-BORRADOR.md): para revisar con un abogado
- [CLAUDE.md](CLAUDE.md): reglas para trabajar en este repositorio
- [Prototipo](docs/PROTOTIPO.md): cómo abrirlo, manual de uso y créditos

**Alcance sin definir.** Puede venderse como página web, como web con agente de WhatsApp o como sistema con panel. Este README describe el alcance completo; los [niveles](docs/CUMPLIMIENTO.md) indican qué cambia.

## Qué resuelve

La habitación, la lancha y la cena se coordinan en tres cuadernos distintos, y un cambio en uno no llega a los otros.

**La regla que no se puede romper:** una habitación no se vende dos veces la misma noche, y una excursión no supera el cupo de la embarcación.

## Pilares

1. **La estadía es el centro.** Habitación, excursiones, restricciones de comida y consumos cuelgan de ella.
2. **El cupo es dinámico.** Si el parque o el clima lo reducen, el sistema deja de vender.
3. **Funciona con internet lento.** En las islas la conexión no es estable: páginas livianas y reintentos seguros.
4. **Listo para más de un cliente.** Toda tabla de negocio lleva `negocio_id`. Aunque se empiece con un solo lodge, queda listo para vender el mismo sistema a otro.
5. **Nada se borra.** Los registros se desactivan o se anulan con motivo. La excepción es el derecho de eliminación de datos personales, que se anonimizan.

## Diseño

> El prototipo es la referencia visual. Esta sección describe cómo es hoy y se actualiza cuando algo cambie. Si no coinciden, manda lo que diga el [registro de cambios](#registro-de-cambios-de-diseño); si el cambio no está anotado, manda el prototipo.

![Animación de la portada de Serena](docs/pantallas/animacion.gif)

El GIF va a 5 cuadros por segundo para que pese poco; en el prototipo el movimiento es fluido.

**Estilo:** Minimalismo editorial, natural y claro. Arena y turquesa profundo. La fauna de la playa es la que da vida a la portada; el diseño se queda quieto.

**Frase de portada:** Despierta frente al **mar.**

### Color

![Paleta de Serena](docs/pantallas/paleta.svg)

| Nombre | Valor | Dónde se usa |
|---|---|---|
| `fondo` | `#F4F1EA` | Fondo general, arena |
| `superficie` | `#E4EAE7` | Secciones alternas |
| `superficie-2` | `#D6E0DC` | Selección |
| `tinta` | `#101A1C` | Texto y botón principal |
| `tinta-suave` | `#4C5C5E` | Texto secundario |
| `línea` | `#CCD8D5` | Separadores |
| `borde-control` | `#7C8E8E` | Bordes de campos y botones |
| `acento` | `#0E6E78` | Turquesa: enlaces, foco y noche ocupada |
| `acento-2` | `#C8763A` | Atardecer: solo detalles y cifras grandes |

Contraste calculado con la fórmula de WCAG 2.2:

| Uso | Colores | Contraste | Resultado |
|---|---|---|---|
| Texto | `#101A1C` sobre `#F4F1EA` | 15,6:1 | Cumple para texto |
| Texto secundario | `#4C5C5E` sobre `#F4F1EA` | 6,2:1 | Cumple para texto |
| Botón principal | `#F4F1EA` sobre `#101A1C` | 15,6:1 | Cumple para texto |
| Acento | `#0E6E78` sobre `#F4F1EA` | 5,2:1 | Cumple para texto |
| Acento 2 | `#C8763A` sobre `#F4F1EA` | 3,0:1 | Texto grande y detalles, no párrafos |
| Borde de control | `#7C8E8E` sobre `#F4F1EA` | 3,0:1 | Cumple para controles |

### Tipografía

| Uso | Familia | Peso | Medida |
|---|---|---|---|
| Título de portada | Inter | 300, con la palabra clave en 700 | `clamp(2.6rem, 7.4vw, 6.3rem)`, interlineado 1.02, espaciado −0.035em |
| Títulos interiores y logotipo | Playfair Display | 400 y 500 | h1 `clamp(2.75rem, 6vw, 5rem)` · h2 `clamp(2rem, 4vw, 3.25rem)`, interlineado 1.1, espaciado −0.018em |
| Texto, tablas y formularios | Inter | 400 y 500 | `1.0625rem`, interlineado 1.7; tablas `0.9375rem` |

En el sistema se cargan con `next/font`, sin pedirlas a Google desde el navegador.

### Formas y espacios

| Elemento | Valor |
|---|---|
| Radio de botones, cajas y campos | 2 px |
| Radio en la portada | Tarjeta de 20 px |
| Botón de portada | Píldora, `999px` |
| Espacio entre secciones | `clamp(72px, 10vw, 180px)` |
| Retícula | 12 columnas, 24 px de separación |
| Menú | 76 px de alto; transparente sobre la foto y con fondo al bajar |
| Bordes | Líneas de 1 px; sin sombras dentro del sitio y del panel |
| Cortes de pantalla | 1180, 980, 860, 640 y 520 px |

### Portada

Playa de Galápagos a pantalla completa. Título arriba a la izquierda. A la derecha, tarjeta de cristal **Elige tu habitación** con habitación, llegada y noches: cada fila cambia al tocarla y el precio se actualiza.

Tarjeta de cristal: degradado blanco de 20 % a 5 % sobre `rgba(14, 10, 7, 0.38)`, desenfoque de 22 px con saturación 1.6, borde blanco al 30 % y sombra `0 26px 60px`. Mide 268 px de ancho. Solo se usa sobre fotos.

### Pantallas

**Sitio público**

| | |
|---|---|
| ![El lodge de Serena](docs/pantallas/02-lodge.jpg)<br/>**El lodge.** Habitaciones, excursiones y mesa | ![Recorrido de Serena](docs/pantallas/03-recorrido.jpg)<br/>**Recorrido.** Cuatro días en la bahía |
| ![Reserva de Serena](docs/pantallas/04-reserva.jpg)<br/>**Reserva.** Habitación, fechas y datos en tres pasos |  |

**Panel de gestión**

| | |
|---|---|
| ![El lodge hoy de Serena](docs/pantallas/05-panel-dash.jpg)<br/>**El lodge hoy.** Ocupación, movimientos y alertas | ![Reservas de Serena](docs/pantallas/06-panel-reservas.jpg)<br/>**Reservas.** Estadía, régimen y estado |
| ![Rack de Serena](docs/pantallas/07-panel-rack.jpg)<br/>**Rack.** Habitaciones por noche | ![Excursiones de Serena](docs/pantallas/08-panel-exp.jpg)<br/>**Excursiones.** Cupos por salida |
| ![La mesa de Serena](docs/pantallas/09-panel-mesa.jpg)<br/>**La mesa.** Cubiertos y restricciones de comida |  |

El **recorrido** tiene cinco actos que avanzan con el desplazamiento: La llegada → El lodge se enciende → La salida → La mesa → La partida. Una cifra a la izquierda cambia con cada acto.

### Componentes

| Componente | Cómo es |
|---|---|
| **Menú** | Logotipo a la izquierda, enlaces al centro e interruptor **Sitio / Panel** a la derecha |
| **Botón principal y secundario** | Relleno sólido y solo borde; `0.875rem`, espaciado 0.08em, 16 × 32 px de relleno |
| **Indicador** | Rótulo pequeño en mayúsculas, cifra en Playfair Display y nota debajo; separados por líneas |
| **Tabla** | Encabezado de `0.625rem` en mayúsculas con espaciado 0.16em; filas con línea inferior |
| **Estado** | Glifo y texto juntos, nunca solo color |
| **Panel lateral** | Entra desde la derecha en 0,5 s, hasta 460 px de ancho, con acciones al pie |
| **Menú del panel** | Columna fija a la izquierda, agrupada por área y con contadores |
| **Fondo** | Dibujo lineal del rubro muy tenue detrás del contenido |
| **Rack** | Habitaciones en filas y noches en columnas; cada celda cambia al tocarla |
| **Cupos** | Barra de ocupación con botones para sumar o restar plazas |

### Movimiento

| Qué se mueve | Cuándo | Cómo | Técnica |
|---|---|---|---|
| **Tortuga gigante** | Siempre | Camina despacio por la playa y se detiene al tocarla | Canvas con recortes · `js/portada-animada.js` |
| **Iguana marina** | Cada 8 a 13 s | Entra, saluda con la cabeza unos 3,6 s y sale corriendo levantando arena; también al tocarla | Canvas con recortes |
| **Título de portada** | Al cargar | Cada línea sube desde abajo en 1,05 s, con 0,16 s entre líneas | CSS |
| **Tarjeta o barra de portada** | Al cargar | Sube 22 px y aparece en 1 s, a los 1,25 s | CSS |
| **Foto de portada** | Al cargar | Acercamiento lento durante 22 s, una sola vez | CSS |
| **Títulos de sección** | Al llegar a ellos | Suben palabra por palabra, con 42 ms entre palabras | JS + CSS |
| **Recorrido** | Al desplazarse | La ilustración SVG avanza con el dedo o la rueda, sin tiempo fijo | JS + SVG |
| **Desplazamiento** | Siempre | Suave, con inercia | Lenis |
| **Botones y enlaces** | Al pasar el cursor | Cambio de fondo u opacidad en 0,3 s; el de portada sube 2 px | CSS |

- **Curva:** `cubic-bezier(.22, 1, .36, 1)`: arranca rápido y frena suave.
- **Movimiento reducido:** foto fija, sin animales en movimiento.
- **Rendimiento:** la animación de la portada se detiene cuando sale de la pantalla.

### Agente de WhatsApp

| | |
|---|---|
| ![Serena en celular](docs/pantallas/celular-portada.jpg) | ![Agente de WhatsApp de Serena en celular](docs/pantallas/celular-whatsapp.jpg) |

- **Posición:** abajo a la derecha. No oscurece ni tapa la página; el mismo botón abre y cierra.
- **Botón:** círculo de 54 px, verde `#25D366`.
- **Ventana:** 304 × 448 px como máximo, radio de 18 px; en celular, 276 px de ancho.
- **Verde de WhatsApp** `#008069` en la cabecera y en los mensajes de la persona, con texto blanco.
- **Colores de la marca** en el resto: fondo `#F8F5EF`, texto `#101A1C`, mensajes del agente `#E6ECE8` y avisos urgentes `#8C4A1F`.
- **Contenido:** menú con opciones y chat con respuestas por palabras clave.

### Celular y accesibilidad

- Se usa completo en celular: las columnas pasan a una y las tablas se desplazan dentro de su caja.
- Todo se maneja con teclado, con foco visible.
- Ningún estado depende solo del color: lleva texto o glifo.
- Las animaciones decorativas no se anuncian a los lectores de pantalla.

### Cómo pasa el diseño al sistema

Estos son los valores del prototipo con los nombres que usa shadcn/ui. Van en `src/app/globals.css`:

```css
:root {
  --background: #F4F1EA;
  --foreground: #101A1C;
  --card: #F4F1EA;
  --card-foreground: #101A1C;
  --popover: #F4F1EA;
  --popover-foreground: #101A1C;
  --primary: #101A1C;
  --primary-foreground: #F4F1EA;
  --secondary: #E4EAE7;
  --secondary-foreground: #101A1C;
  --muted: #D6E0DC;
  --muted-foreground: #4C5C5E;
  --accent: #E4EAE7;
  --accent-foreground: #101A1C;
  --border: #CCD8D5;
  --input: #7C8E8E;
  --ring: #0E6E78;
  --radius: 2px;

  /* propios de la marca */
  --marca-acento-2: #C8763A;
}
```

- Cada componente usa estas variables; ningún color se escribe suelto. Así, cambiar un tono es cambiar una línea.
- Las animaciones en Canvas o WebGL se reutilizan como componentes de cliente que cargan después del texto. Lenis se conserva para el desplazamiento suave.
- El panel no lleva animaciones de portada: ahí importa trabajar rápido.

### Qué se mantiene y qué puede cambiar

**Se mantiene**
- La palabra clave destacada del título y su entrada por líneas.
- Playfair Display para títulos interiores e Inter para lo demás.
- Radios de 2 px dentro del sitio y del panel; formas redondeadas solo en la portada y en WhatsApp.
- Mucho aire, líneas finas y sin sombras en tablas y cajas.
- La tortuga y la iguana marina, siempre con movimientos creíbles.
- La tarjeta de reserva no tapa a los animales.

**Puede cambiar**
- Fotos, textos, precios y datos de ejemplo: hoy son ficticios.
- Nombre, logotipo y color de acento, cuando exista una marca real.
- Orden de las secciones y cantidad de módulos visibles, según lo que contrate el cliente.
- Las tablas en celular: pueden pasar a tarjetas si las pruebas con usuarios lo piden.

### Registro de cambios de diseño

Cada cambio se anota aquí, con su captura actualizada en `docs/pantallas/`.

| Fecha | Cambio | Motivo |
|---|---|---|
| 2026-12-24 | Se documenta el diseño del prototipo | Punto de partida |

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
| Estilos | Tailwind CSS + shadcn/ui | Los valores del [diseño](#cómo-pasa-el-diseño-al-sistema) pasan a variables del tema |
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

**Inteligencia artificial:** apagada por defecto. Se activa por escrito, después de evaluar riesgos.

El detalle está en [Seguridad](docs/SEGURIDAD.md), [Cumplimiento](docs/CUMPLIMIENTO.md) e [IA](docs/IA.md). Es una guía técnica, no asesoría legal.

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
| **Antes de producción** 🔒 | [Lista obligatoria de seguridad](docs/ANTES-DE-PRODUCCION.md) | Todas las casillas están marcadas, con fecha |

**S0 empezó el 2026-12-24** por pedido de Anthony; el avance está en [Estado](docs/ESTADO.md). Las fases S1 en adelante esperan a que Anthony lo decida o un cliente confirme, y antes se revisan las preguntas de [Decisiones](docs/DECISIONES.md). Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
cd docs/prototipo
python -m http.server 8000
```

Abre `http://localhost:8000`.

## Levantar el sistema en local

Necesita Node 24 y Docker Desktop abierto.

```bash
npm install
cp .env.example .env.local      # pega la anon key que muestra el paso siguiente
npx supabase start              # base local: API en :55421, Studio en :55423
npx supabase db reset           # migraciones y datos ficticios
npm run tipos:bd                # regenera src/types/database.ts
npm run dev                     # http://localhost:3005
npm run test:bd                 # pruebas de permisos y RLS
```

Cada prototipo usa puertos propios, así que pueden correr a la vez sin chocar con GymOS. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
