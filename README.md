# DANKO GYM - Fitness Center

Plataforma web moderna, multilingüe y de alto impacto visual para **DANKO GYM - Fitness Center**, desarrollada con **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4** y **Firebase**. Integra landing page comercial, portal del atleta, tienda exclusiva para miembros, pagos con **Google Pay**, panel administrativo con control de roles y envío de notificaciones por **Gmail**.

---

## Presentación del Proyecto

**DANKO GYM - Fitness Center** combina una presencia digital enfocada en conversión con un ecosistema operativo completo para gestionar miembros, suscripciones, rutinas, planes nutricionales e inventario de tienda:

- **Landing Page Comercial (`/`)**: Hero con identidad visual negra/rojo intenso, 4 áreas de entrenamiento, 3 planes comparativos (`Plan Básico $25/mes`, `Plan Pro $40/mes`, `Plan VIP Elite $65/mes`), horarios lunes a domingo, ubicación y formulario de contacto validado.
- **Multilingüe Persistente (4 Idiomas)**: Selector persistente en toda la plataforma para **Español (`es`)**, **Inglés (`en`)**, **Francés (`fr`)** y **Criollo Haitiano (`ht`)**.
- **Autenticación de Clientes (`/acceso`)**: Inicio de sesión y registro con **Correo y Contraseña** (con verificación de correo) y acceso social con **Google**, **Facebook** y **GitHub**.
- **Portal del Atleta (`/portal`)**: Gestión y pago de suscripciones con **Google Pay**, seguimiento de tareas asignadas por el coach, visualización de dieta diaria semanal (Lunes a Domingo), registro personal de entrenamientos (series, repeticiones y carga en kg) e historial de pagos.
- **Tienda Exclusiva de Miembros (`/store`)**: Catálogo filtrado por categorías (*Suplementos*, *Equipamiento*, *Indumentaria*), carrito interactivo, checkout atómico con **Google Pay** e historial de pedidos.
- **Panel Administrativo (`/admin`)**: Control integral de clientes, suscripciones, libro de pagos Google Pay, envío de tareas, editor de dietas semanales (7 días), gestión de catálogo y pedidos, y cola de notificaciones por **Gmail** con confirmación previa antes de cada envío.
- **Diseño Mobile-First**: Interfaz optimizada para dispositivos móviles (`390px`+) y escritorio (`1440px`+), sin desbordamiento horizontal.

---

## Stack Tecnológico

| Capa | Tecnología |
| :--- | :--- |
| Framework | Next.js 15 (App Router, Standalone Output) |
| Lenguaje | TypeScript 5.9 (Strict Mode) |
| UI & Estilos | React 19, Tailwind CSS v4, Lucide Icons, Motion (`motion/react`) |
| Base de Datos & Auth | Firebase Authentication + Cloud Firestore + Reglas endurecidas (`firestore.rules`) |
| Pagos | Google Pay Web API (`PaymentsClient` en modo `TEST` / `PRODUCTION`) |
| Correos | Gmail REST API (`https://www.googleapis.com/auth/gmail.send`) vía Next.js Route Handler (`/api/gmail/send`) |
| Testing & Calidad | `node:test` + `tsx`, ESLint (`eslint-config-next` + `@firebase/eslint-plugin-security-rules`) |

---

## Datos de Acceso y Configuración del Administrador

Por seguridad, **no se almacenan contraseñas en texto plano en el código ni en este repositorio**. El acceso administrativo está protegido mediante **Firebase Authentication** y **Firestore Security Rules** (`firestore.rules`), requiriendo correo verificado (`email_verified == true`) y privilegio de administrador.

### Administrador Principal (Bootstrap Admin)

- **Correo de acceso**: `hermidesm05@gmail.com`
- **Ruta del panel**: `/admin`
- **Métodos de acceso**:
  1. **Con Google (Inmediato)**: Entra a `/admin` y haz clic en **"Continuar con Google"** usando `hermidesm05@gmail.com`.
  2. **Con Correo y Contraseña**:
     - En `/admin`, el campo de correo viene preconfigurado con `hermidesm05@gmail.com`.
     - Haz clic en **"Definir o restablecer contraseña por correo"** para recibir el enlace oficial de Firebase Auth y establecer tu contraseña, **o**
     - Crea/asigna la contraseña directamente desde **Firebase Console > Authentication > Users**.

### Roles de Acceso y Cómo Asignar Administrador o Coach

El sistema cuenta con tres niveles de rol en `/admin`:

- **Administrador (`admin`)**: Acceso completo a toda la plataforma (resumen financiero y pagos Google Pay, gestión de clientes y membresías, asignación de roles, tareas, dietas semanales, catálogo de tienda, detalle/despacho de pedidos y envíos por Gmail). **Cualquier administrador activo** puede promover o cambiar el rol de otros usuarios a **Admin** o **Coach**.
- **Coach (`coach`)**: Acceso exclusivo de entrenamiento en `/admin` para gestionar **Enviar Tareas**, **Dietas Semanales** y consultar **Atletas & Entrenos** (sin acceso a facturación, pagos Google Pay, tienda/pedidos, Gmail ni asignación de roles).
- **Miembro (`member`)**: Acceso al portal del atleta (`/portal`) y tienda exclusiva (`/store`).

#### Pasos para asignar a cualquier usuario como Administrador o Coach:

1. Registra la nueva cuenta con correo y contraseña en `/acceso` (pestaña **Registrarse**) o con Google, y confirma el correo si aplica.
2. Inicia sesión en `/admin` con el administrador actual (por ejemplo `hermidesm05@gmail.com` u otro administrador ya asignado).
3. Ve a la pestaña **Clientes > Cuentas Registradas** y selecciona el nuevo rol en el desplegable junto al usuario: **Miembro**, **Coach (Solo Entreno/Dietas)** o **Admin (Acceso Total)**.

*(Nota: si habilitas Facebook o GitHub como métodos de acceso adicionales en `/acceso`, actívalos primero en **Firebase Console > Authentication > Sign-in method**).*

---

## Estructura del Proyecto y Rutas

```text
├── app/
│   ├── api/gmail/send/route.ts    # Endpoint servidor para enviar correos RFC 2822 vía Gmail API
│   ├── acceso/page.tsx            # Login y registro de miembros (Google, Facebook, GitHub, Email)
│   ├── portal/page.tsx            # Portal del atleta (plan, tareas, dieta semanal, entrenos, pagos)
│   ├── store/page.tsx             # Tienda exclusiva para miembros logueados con Google Pay
│   ├── admin/page.tsx             # Consola administrativa integral y despacho de Gmail
│   ├── layout.tsx                 # Layout raíz con fuentes Oswald/DM Sans, ErrorBoundary y FirebaseProvider
│   ├── globals.css                # Configuración global Tailwind CSS v4
│   └── page.tsx                   # Landing page principal
├── components/
│   ├── AdminClient.tsx            # Lógica e interfaz del panel administrativo
│   ├── AuthPageClient.tsx         # Flujo de autenticación y verificación de correo
│   ├── ConfirmEmailModal.tsx      # Modal obligatorio de confirmación antes de enviar por Gmail
│   ├── DankoGymLanding.tsx        # Orquestador de la landing page
│   ├── DankoLogo.tsx              # Logotipo oficial de DANKO GYM
│   ├── ErrorBoundary.tsx          # Captura global de errores de React y Firestore
│   ├── FirebaseProvider.tsx       # Contexto de sesión Firebase Auth, perfil y token Gmail en memoria
│   ├── GooglePayModal.tsx         # Modal de checkout Google Pay (Wallet nativa + tarjetas TEST)
│   ├── PlatformNav.tsx            # Navegación superior responsive para rutas de plataforma
│   ├── PortalClient.tsx           # Portal del atleta
│   ├── StoreClient.tsx            # Tienda y carrito de miembros
│   └── ...                        # Secciones de landing (Navbar, Hero, Programs, Memberships, ScheduleContact, Footer)
├── lib/
│   ├── firebase.ts                # Inicialización SDK Firebase Auth & Firestore y handleFirestoreError
│   ├── gmail.ts                   # Caché en memoria del token OAuth y cola email_outbox
│   ├── gym-data.ts                # Traducciones ES/EN/FR/HT y validadores de landing
│   ├── platform-i18n.ts           # Traducciones ES/EN/FR/HT para auth, portal, store y admin
│   ├── platform-types.ts          # Interfaces TypeScript del modelo de datos
│   └── platform-utils.ts          # Funciones puras (precios, totales, dietas, catálogo inicial)
├── firestore.rules                # Reglas de seguridad Firestore endurecidas
├── firebase-blueprint.json        # Esquema declarativo de entidades y colecciones
├── firebase-applet-config.json    # Configuración pública del proyecto Firebase Web
└── public/assets/aistudio/Gemini_Generated_Image_8lpopq8lpopq8lpo_cc2ee55b.jpeg  # Logotipo oficial del cliente usado en Navbar, Hero, Footer y navegación interna
```

### Logotipo Oficial del Cliente

El componente `components/DankoLogo.tsx` carga directamente el archivo original proporcionado en `public/assets/aistudio/Gemini_Generated_Image_8lpopq8lpopq8lpo_cc2ee55b.jpeg` usando `object-contain` para respetar el 100% de las proporciones y el arte original de la marca en la barra de navegación, el Hero, el footer y todas las rutas de la plataforma.

---

## Modelo de Datos en Firestore y Seguridad

Las reglas en `firestore.rules` aplican aislamiento por propietario, validación estricta de tipos/longitudes y transacciones atómicas (`writeBatch`) para pagos:

- `admins/{uid}`: Lista de administradores autorizados (cualquier administrador actual puede promover o revocar otros administradores).
- `coaches/{uid}`: Lista de coaches autorizados con acceso exclusivo a tareas, dietas y seguimiento de entrenamientos.
- `users/{uid}`: Perfil, rol, plan activo (`none | basic | pro | vip`), estado y vigencia. Activar un plan desde cliente exige un documento de pago `succeeded` en el mismo batch.
- `clients/{clientId}`: Directorio de clientes incluidos manualmente por el administrador.
- `tasks/{taskId}`: Tareas enviadas por el administrador; el cliente solo puede actualizar el estado (`pending` → `in_progress` → `completed`).
- `diets/{dietId}`: Programación nutricional semanal (`mon` a `sun`) con calorías y macronutrientes.
- `workouts/{workoutId}`: Entrenamientos personales registrados por cada miembro.
- `products/{productId}`: Catálogo oficial de la tienda (visible solo para usuarios autenticados).
- `orders/{orderId}`: Pedidos pagados vía Google Pay (requieren registro atómico en `payments`).
- `payments/{paymentId}`: Libro contable inmutable de transacciones Google Pay (`subscription` y `store`).
- `email_outbox/{id}`: Cola de alertas generadas por solicitudes de contacto, registros, pagos de membresía y pedidos de tienda para despacho desde `/admin` vía Gmail.

---

## Instalación y Desarrollo Local

### 1. Requisitos Previos

- **Node.js 20+** y `npm`
- Proyecto Firebase con **Authentication** (Google y Correo/Contraseña habilitados) y **Cloud Firestore**

### 2. Clonar e Instalar Dependencias

```bash
npm install
```

### 3. Variables de Entorno

Crea un archivo `.env.local` tomando como base `.env.example`:

```env
# URL pública donde corre la aplicación (local o producción)
APP_URL="http://localhost:3000"

# Solo requerida si agregas endpoints con Gemini API en el servidor
GEMINI_API_KEY="TU_GEMINI_API_KEY"
```

> **Nota**: La configuración cliente de Firebase se lee desde `firebase-applet-config.json`. Nunca expongas claves secretas privadas con el prefijo `NEXT_PUBLIC_`.

### 4. Comandos Disponibles

```bash
# Iniciar servidor de desarrollo (puerto 3000)
npm run dev

# Compilar para producción
npm run build

# Iniciar build de producción
npm run start

# Ejecutar ESLint (código Next.js)
npm run lint

# Auditar reglas de seguridad de Firestore
npx eslint firestore.rules

# Ejecutar pruebas unitarias
npx --yes tsx --test lib/gym-data.test.ts lib/platform-utils.test.ts
```

---

## Configuración y Despliegue en Vercel y Otros Servicios

### Despliegue en Vercel (Recomendado)

1. Sube el repositorio a **GitHub**, **GitLab** o **Bitbucket**.
2. En [Vercel](https://vercel.com/), selecciona **Add New Project** e importa el repositorio.
3. Verifica la configuración del proyecto:
   - **Framework Preset**: `Next.js`
   - **Build Command**: `npm run build`
   - **Output Directory**: *(por defecto de Next.js)*
   - **Install Command**: `npm install`
4. En **Settings > Environment Variables**, añade:
   - `APP_URL` = `https://tu-proyecto.vercel.app`
   - `GEMINI_API_KEY` = *(opcional, solo si usas funciones servidor con Gemini)*
5. Haz clic en **Deploy**.

#### Pasos Obligatorios Post-Despliegue (Firebase + Google OAuth)

Para que **Google Sign-In**, **Email/Password** y el **envío por Gmail** funcionen en tu dominio de Vercel (o dominio personalizado):

1. **Firebase Console > Authentication > Settings > Authorized domains**:
   - Agrega tu dominio de producción (ej. `tu-proyecto.vercel.app` y tu dominio personalizado si aplica).
2. **Google Cloud Console > APIs & Services > Credentials**:
   - Abre el **OAuth 2.0 Client ID** configurado en `firebase-applet-config.json` (`oAuthClientId`).
   - En **Authorized JavaScript origins**, agrega `https://tu-proyecto.vercel.app`.
   - En **APIs & Services > Library**, verifica que **Gmail API** esté habilitada y que la pantalla de consentimiento OAuth incluya el scope `https://www.googleapis.com/auth/gmail.send` (en modo *Testing*, agrega los correos administradores en *Test users* o publica la app).
3. **Desplegar Reglas de Firestore**:
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project <TU_PROJECT_ID>
   ```
4. **Google Pay en Producción**:
   - El archivo `components/GooglePayModal.tsx` está configurado en entorno `'TEST'` para pruebas seguras sin cargos reales.
   - Para aceptar pagos reales en producción, registra tu comercio en la **Google Pay & Wallet Console**, cambia `environment: 'TEST'` a `'PRODUCTION'`, configura tu `merchantId` y pasarela de pago real (`gateway` / `gatewayMerchantId` como Stripe o Adyen) y valida los montos en servidor.

---

### Despliegue en Otros Servicios

#### Google Cloud Run / Docker / Railway / Render / VPS

El proyecto incluye `output: 'standalone'` en `next.config.ts`, ideal para contenedores y servidores Node.js:

```bash
# Instalar dependencias y compilar
npm ci
npm run build

# Ejecutar en producción (puerto 3000 por defecto)
PORT=3000 npm run start
```

- **Cloud Run**: Apunta el puerto del contenedor al `3000` (o variable `PORT`), define `APP_URL` con la URL HTTPS asignada por Cloud Run y añade dicha URL a los dominios autorizados de Firebase Authentication y Google OAuth.
- **Railway / Render**: Configura **Build Command** como `npm install && npm run build` y **Start Command** como `npm run start`.
- **Firebase App Hosting**: Compatible de forma nativa con Next.js App Router conectado a tu repositorio GitHub y al mismo proyecto Firebase.
