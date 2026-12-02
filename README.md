# Libreta Virtual de Cumpleaños

Una libreta digital donde familiares y amigos pueden dejar un **comentario o una frase de cumpleaños**. Cada mensaje se guarda y se muestra en la página, como si fuera una libreta de dedicatorias que todos pueden firmar.

## Índice

1. [Propósito](#propósito)
2. [Cómo funciona](#cómo-funciona)
3. [Tecnología utilizada](#tecnología-utilizada)
   - [Sobre Payload CMS](#sobre-payload-cms)
4. [Estructura del proyecto](#estructura-del-proyecto)
5. [Instalación y uso local](#instalación-y-uso-local)
   - [Variables de entorno](#variables-de-entorno)
6. [Administración](#administración)
7. [Despliegue](#despliegue)
8. [Créditos](#créditos)

## Propósito

- Reunir en un solo lugar las felicitaciones, frases y buenos deseos de quienes quieren celebrar el cumpleaños.
- Que cualquier invitado pueda escribir su mensaje desde el celular o la computadora, sin crear cuenta.
- Conservar los mensajes para releerlos después de la fiesta.

## Cómo funciona

1. La persona abre la página de la libreta.
2. Escribe su nombre y su mensaje o frase de cumpleaños.
3. Envía el mensaje, que se guarda en el backend.
4. El mensaje aparece en la libreta junto con los demás.

## Tecnología utilizada

| Capa | Tecnología | Para qué se usa |
|------|------------|-----------------|
| Diseño | **Figma** | Diseño de la interfaz (pantallas, componentes y versión responsive) |
| Frontend | `[COMPLETAR: p. ej. Next.js / React / HTML + CSS + JS]` | Interfaz que ven y usan los invitados |
| Backend / CMS | **Payload CMS** | Define la colección de mensajes, ofrece la API y el panel de administración |
| Base de datos | `[COMPLETAR: MongoDB / PostgreSQL / SQLite]` | Almacena los mensajes |
| Lenguaje | `[COMPLETAR: TypeScript / JavaScript]` | Código del proyecto |
| Hosting | `[COMPLETAR: Netlify / Vercel / otro]` | Publicación del sitio |

### Sobre Payload CMS

Payload es un CMS "headless" (sin interfaz pública propia) que se ejecuta junto al código del proyecto. En este proyecto se encarga de:

- **Definir la colección de mensajes** (por ejemplo: nombre, mensaje, fecha).
- **Exponer una API** para que la página lea y envíe mensajes.
- **Ofrecer un panel de administración** donde la persona cumpleañera puede revisar, editar o eliminar mensajes.

## Estructura del proyecto

```
LibretaVirtualDeCumple/
├── [COMPLETAR: carpetas principales]
├── package.json
└── README.md
```

## Instalación y uso local

```bash
# 1. Clonar el repositorio
git clone https://github.com/ameaguilar/LibretaVirtualDeCumple.git
cd LibretaVirtualDeCumple

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Edita .env con los valores de tu proyecto

# 4. Iniciar en modo desarrollo
npm run dev
```

> `[COMPLETAR: confirmar que los comandos coinciden con los scripts de package.json]`

### Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `[COMPLETAR: p. ej. DATABASE_URI]` | Cadena de conexión a la base de datos |
| `[COMPLETAR: p. ej. PAYLOAD_SECRET]` | Clave secreta de Payload |

> **Importante:** nunca subas el archivo `.env` al repositorio.

## Administración

El panel de Payload permite moderar la libreta: ver todos los mensajes, editarlos o eliminarlos. Accede desde `[COMPLETAR: p. ej. /admin]` con la cuenta de administrador.

## Despliegue

`[COMPLETAR: pasos o liga del sitio publicado]`

## Créditos

Hecho con cariño para celebrar un cumpleaños. Diseño en Figma, desarrollo por [@ameaguilar](https://github.com/ameaguilar).
