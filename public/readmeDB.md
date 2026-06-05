# Documentacion de Base de Datos — Supabase

> Este documento describe el esquema de base de datos necesario para que el landing page funcione como un **CMS ligero** editable desde Supabase. Permite modificar textos, features, testimoniales, gestionar autenticacion de usuarios y almacenar leads sin tocar codigo.

---

## 1. Configuracion Rapida

1. Crea un proyecto en [https://supabase.com](https://supabase.com).
2. Ve a **Project Settings > API** y copia:
   - `URL` -> pegala en `public/js/index.js` y `public/js/auth.js` como `SUPABASE_URL`
   - `anon public` API Key -> pegala como `SUPABASE_KEY`
3. Ve al **SQL Editor** y ejecuta los scripts de creacion de tablas que aparecen abajo.
4. Descomenta la linea de importacion de `@supabase/supabase-js` en `index.js` y `auth.js`.
5. Habilita **Authentication > Providers > Email** en el dashboard de Supabase.

---

## 2. Tablas

### 2.1 `site_content`
Almacena textos editables del sitio (hero, CTA, footer, etc.).

| Columna      | Tipo         | Restriccion           | Descripcion                                |
|--------------|--------------|-----------------------|--------------------------------------------|
| id           | uuid         | PK, default gen_random_uuid() | Identificador unico               |
| section      | text         | NOT NULL              | Seccion afectada: `hero`, `about`, `cta`   |
| key          | text         | NOT NULL              | Clave del campo: `title`, `subtitle`...  |
| value        | text         | NOT NULL              | Contenido HTML o texto plano               |
| type         | text         | default 'text'        | `text`, `html`, `markdown`                 |
| updated_at   | timestamptz  | default now()         | Ultima modificacion                        |

**Ejemplo de datos:**
```sql
INSERT INTO site_content (section, key, value, type) VALUES
('hero', 'badge', 'Nueva plataforma 2026', 'text'),
('hero', 'title', 'Transforma tu vision en <span class="text-gradient">realidad digital</span>', 'html'),
('hero', 'subtitle', 'Disenamos experiencias web modernas...', 'text');
```

---

### 2.2 `features`
Tarjetas de servicios/caracteristicas en la seccion Features.

| Columna      | Tipo         | Restriccion           | Descripcion                                |
|--------------|--------------|-----------------------|--------------------------------------------|
| id           | uuid         | PK                    | Identificador unico                        |
| icon         | text         | NOT NULL              | Nombre del icono Lucide (ej: `rocket`)     |
| title        | text         | NOT NULL              | Titulo de la tarjeta                       |
| description  | text         | NOT NULL              | Texto descriptivo                          |
| display_order| int2         | default 0             | Orden de visualizacion                     |
| is_active    | boolean      | default true          | Mostrar/ocultar tarjeta                    |
| created_at   | timestamptz  | default now()         | Fecha de creacion                          |

---

### 2.3 `testimonials`
Testimonios de clientes.

| Columna      | Tipo         | Restriccion           | Descripcion                                |
|--------------|--------------|-----------------------|--------------------------------------------|
| id           | uuid         | PK                    | Identificador unico                        |
| name         | text         | NOT NULL              | Nombre del cliente                         |
| role         | text         | NOT NULL              | Cargo y empresa                            |
| quote        | text         | NOT NULL              | Texto del testimonio                       |
| avatar_url   | text         |                       | URL de foto (opcional)                     |
| initials     | text         |                       | Iniciales para placeholder                 |
| display_order| int2         | default 0             | Orden de visualizacion                     |
| is_active    | boolean      | default true          | Mostrar/ocultar                            |
| created_at   | timestamptz  | default now()         | Fecha de creacion                          |

---

### 2.4 `profiles` (Extiende auth.users)
Perfiles de usuarios registrados via Supabase Auth. Se crea automaticamente con un trigger.

| Columna      | Tipo         | Restriccion           | Descripcion                                |
|--------------|--------------|-----------------------|--------------------------------------------|
| id           | uuid         | PK, references auth.users | ID vinculado al usuario de Auth        |
| full_name    | text         |                       | Nombre completo del usuario                |
| email        | text         |                       | Correo (redundante para queries rapidas)   |
| avatar_url   | text         |                       | URL de avatar                              |
| role         | text         | default 'user'        | `user`, `editor`, `admin`                  |
| created_at   | timestamptz  | default now()         | Fecha de registro                          |
| updated_at   | timestamptz  | default now()         | Ultima actualizacion                       |

---

### 2.5 `contacts` (Leads)
Mensajes enviados desde el formulario de contacto.

| Columna      | Tipo         | Restriccion           | Descripcion                                |
|--------------|--------------|-----------------------|--------------------------------------------|
| id           | uuid         | PK                    | Identificador unico                        |
| name         | text         | NOT NULL              | Nombre completo                            |
| email        | text         | NOT NULL              | Correo electronico                         |
| subject      | text         | NOT NULL              | Asunto seleccionado                        |
| message      | text         | NOT NULL              | Cuerpo del mensaje                         |
| source       | text         | default 'landing_page'| Origen del lead                            |
| is_read      | boolean      | default false         | Estado de lectura (para panel admin)       |
| created_at   | timestamptz  | default now()         | Fecha de recepcion                         |

---

### 2.6 `newsletter`
Suscriptores del boletin.

| Columna      | Tipo         | Restriccion           | Descripcion                                |
|--------------|--------------|-----------------------|--------------------------------------------|
| id           | uuid         | PK                    | Identificador unico                        |
| email        | text         | NOT NULL, UNIQUE      | Correo del suscriptor                      |
| is_active    | boolean      | default true          | Suscrito / dado de baja                    |
| subscribed_at| timestamptz  | default now()         | Fecha de suscripcion                       |

---

## 3. SQL Completo de Creacion

Ejecuta esto en el SQL Editor de Supabase:

```sql
-- Activar extension UUID si no esta activa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================== CMS / CONTENIDO ====================

-- Tabla: site_content
CREATE TABLE IF NOT EXISTS site_content (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    section text NOT NULL,
    key text NOT NULL,
    value text NOT NULL,
    type text DEFAULT 'text',
    updated_at timestamptz DEFAULT now()
);

-- Tabla: features
CREATE TABLE IF NOT EXISTS features (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    icon text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    display_order smallint DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

-- Tabla: testimonials
CREATE TABLE IF NOT EXISTS testimonials (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    role text NOT NULL,
    quote text NOT NULL,
    avatar_url text,
    initials text,
    display_order smallint DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

-- ==================== AUTENTICACION ====================

-- Tabla: profiles (extiende auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    full_name text,
    email text,
    avatar_url text,
    role text DEFAULT 'user',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Trigger: crear perfil automaticamente al registrar usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, role)
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data->>'full_name',
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'user')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Activar trigger (solo si no existe)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created'
    ) THEN
        CREATE TRIGGER on_auth_user_created
        AFTER INSERT ON auth.users
        FOR EACH ROW
        EXECUTE FUNCTION public.handle_new_user();
    END IF;
END $$;

-- ==================== LEADS / NEWSLETTER ====================

-- Tabla: contacts
CREATE TABLE IF NOT EXISTS contacts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    source text DEFAULT 'landing_page',
    is_read boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- Tabla: newsletter
CREATE TABLE IF NOT EXISTS newsletter (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    email text NOT NULL UNIQUE,
    is_active boolean DEFAULT true,
    subscribed_at timestamptz DEFAULT now()
);
```

---

## 4. Row Level Security (RLS)

Es **obligatorio** habilitar RLS para produccion. Ejecuta estas politicas:

```sql
-- ==================== CMS ====================
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE features ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read site_content" ON site_content FOR SELECT USING (true);
CREATE POLICY "Allow public read features" ON features FOR SELECT USING (true);
CREATE POLICY "Allow public read testimonials" ON testimonials FOR SELECT USING (true);

CREATE POLICY "Allow authenticated update site_content" ON site_content FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update features" ON features FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Allow authenticated update testimonials" ON testimonials FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- ==================== AUTH / PROFILES ====================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Usuarios pueden ver y editar su propio perfil
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Admins pueden ver todos los perfiles (opcional)
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
);

-- ==================== LEADS ====================
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter ENABLE ROW LEVEL SECURITY;

-- Cualquiera puede insertar (formularios publicos)
CREATE POLICY "Allow public insert contacts" ON contacts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public insert newsletter" ON newsletter FOR INSERT WITH CHECK (true);

-- Solo autenticados pueden leer/modificar
CREATE POLICY "Allow admin read contacts" ON contacts FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Allow admin read newsletter" ON newsletter FOR SELECT USING (auth.role() = 'authenticated');
```

---

## 5. Configuracion de Authentication

### 5.1 Habilitar Email Provider (sin confirmacion)
1. Ve a **Authentication > Providers** en el dashboard de Supabase.
2. Activa **Email**.
3. Configura:
   - **Confirm email**: **OFF** (desactivado para permitir correos ficticios)
   - **Secure email change**: ON
   - **Password recovery**: ON

### 5.2 URL de Redireccion
En **Authentication > URL Configuration**, configura:
- **Site URL**: `https://tudominio.com/auth.html`
- **Redirect URLs**: `https://tudominio.com/auth.html`

### 5.3 Templates de Email (opcional)
Personaliza los correos de confirmacion y recuperacion en **Authentication > Email Templates**.

---

## 6. Conexion desde el Frontend

### 6.1 Landing Page (`public/js/index.js`)
Actualiza estas lineas:

```javascript
const SUPABASE_URL = 'https://abcdefgh12345678.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIs...anon-key';
```

Descomenta la importacion:

```javascript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
```

### 6.2 Auth Page (`public/js/auth.js`)
Haz el mismo cambio en `auth.js` para que comparta la misma instancia de Supabase.

> **Nota:** Los archivos usan `type="module"`, por lo que la importacion via CDN es valida. Si prefieres un bundler (Vite, Webpack), instala: `npm install @supabase/supabase-js`.

---

## 7. Flujo de Datos

```
Supabase Dashboard
       |
       v
+------------------+      +------------------+
|  site_content    | ---> |  Hero textos     |
|  features        | ---> |  Tarjetas        |
|  testimonials    | ---> |  Testimonios     |
+------------------+      +------------------+
       |
       v
+------------------+      +------------------+
|  auth.users      | ---> |  Login/Registro  |
|  profiles        | ---> |  Perfiles        |
+------------------+      +------------------+
       |
       v
+------------------+      +------------------+
|  Form Contacto   | ---> |  contacts        |
|  Form Newsletter   | ---> |  newsletter      |
+------------------+      +------------------+
```

---

## 8. Buenas Practicas

- **No expongas** la `service_role key` en el frontend. Usa solo la `anon key`.
- La tabla `profiles` se sincroniza automaticamente con `auth.users` gracias al trigger.
- Si necesitas subir imagenes (avatars), usa el **Storage** de Supabase y guarda la URL publica en `profiles.avatar_url`.
- Usa `supabase.auth.onAuthStateChange()` en el frontend para detectar login/logout en tiempo real.
- Habilita **Google OAuth** o **GitHub OAuth** en Providers si quieres login social.

---

## 9. Posibles Extensiones Futuras

- Tabla `pages` para multiples landing pages.
- Tabla `media` para gestion de imagenes/videos.
- Tabla `settings` para configuracion global (colores, logo, SEO meta tags).
- Agregar login social (Google, GitHub) en Authentication > Providers.
- Crear un panel de admin para gestionar leads y contenido.
