import { getPayload } from 'payload'
import config from '@payload-config'
import { appAuth } from '@/lib/app-auth'

export async function GET() {
  try {
    const user = await appAuth.currentUser()
    if (!user) return Response.json({ user: null, messages: [] })
    const payload = await getPayload({ config })
    const messages = await payload.find({ collection: 'birthday-messages', user, overrideAccess: false, depth: 1, sort: '-createdAt', limit: 100 })
    return Response.json({ user: { name: user.name }, messages: messages.docs.map(doc => ({ id: doc.id, message: doc.message, image: doc.image && typeof doc.image === 'object' ? { url: doc.image.url, name: doc.image.originalName } : null })) }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch { return Response.json({ error: 'No pudimos abrir tu libreta. Inténtalo de nuevo.' }, { status: 500 }) }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (origin && new URL(origin).host !== host) return Response.json({ error: 'Solicitud no permitida.' }, { status: 403 })
  try {
    const multipart = request.headers.get('content-type')?.includes('multipart/form-data')
    const form = multipart ? await request.formData() : null
    const body = form ? Object.fromEntries(form) : await request.json()
    if (body.action === 'logout') {
      await appAuth.logout()
      return Response.json({ ok: true })
    }
    const payload = await getPayload({ config })
    if (body.action === 'message') {
      const user = await appAuth.currentUser()
      if (!user) return Response.json({ error: 'Inicia sesión para dejar tu mensaje.' }, { status: 401 })
      const message = typeof body.message === 'string' ? body.message.trim() : ''
      if (message.length < 5 || message.length > 2000) return Response.json({ error: 'Escribe entre 5 y 2000 caracteres.' }, { status: 400 })
      let image
      const file = form?.get('image')
      if (file instanceof File && file.size > 0) {
        if (file.size > 3 * 1024 * 1024 || !/\.jpe?g$/i.test(file.name) || file.type !== 'image/jpeg') {
          return Response.json({ error: 'Elige una imagen JPG o JPEG de hasta 3 MB.' }, { status: 400 })
        }
        const bytes = Buffer.from(await file.arrayBuffer())
        if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
          return Response.json({ error: 'El archivo no es una imagen JPEG válida.' }, { status: 400 })
        }
        image = await payload.create({
          collection: 'dedication-images', user, overrideAccess: false,
          data: { originalName: file.name, alt: 'Imagen adjunta a una dedicatoria', owner: user.id },
          file: { data: bytes, name: `${crypto.randomUUID()}.jpg`, mimetype: 'image/jpeg', size: bytes.length },
        })
      }
      await payload.create({ collection: 'birthday-messages', user, overrideAccess: false, data: { message, author: user.id, ...(image ? { image: image.id } : {}) } })
      return Response.json({ ok: true })
    }
    if (!['login', 'register'].includes(body.action)) return Response.json({ error: 'Acción no válida.' }, { status: 400 })
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 128) return Response.json({ error: 'Introduce un correo válido y una contraseña de 8 a 128 caracteres.' }, { status: 400 })
    if (body.action === 'register') {
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      if (!name || name.length > 80) return Response.json({ error: 'Introduce tu nombre (máximo 80 caracteres).' }, { status: 400 })
      await payload.create({ collection: 'users', overrideAccess: false, data: { email, password, name } })
    }
    const user = await appAuth.login(email, password)
    return Response.json({ user: { name: user.name } })
  } catch {
    return Response.json({ error: 'No pudimos completar la solicitud. Revisa tus datos; si ya tienes cuenta, inicia sesión.' }, { status: 400 })
  }
}
