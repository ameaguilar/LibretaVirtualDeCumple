'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Image from 'next/image'

type Layer = 'login' | 'register' | 'write' | 'messages' | 'about' | 'thanks' | null
type Message = { id: string | number; message: string; image?: { url?: string; name: string } | null }

function DedicationImage({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false)
  return <figure className="mt-3">{failed ? <p role="status" className="text-sm text-[#a62b27]">No se pudo cargar la imagen. Vuelve a abrir tus dedicatorias para intentarlo de nuevo.</p> : <div className="relative h-56 w-full"><Image src={src} alt="Imagen adjunta a la dedicatoria" fill sizes="(max-width: 465px) 85vw, 385px" className="object-contain" onError={() => setFailed(true)} /></div>}<figcaption className="mt-2 break-all text-sm">{name}</figcaption></figure>
}

function Cake({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 180 165" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M48 88v42c18 13 68 13 86-1V88M48 110c8-15 15 14 24 0s16 13 24 0 16 12 25 0 13-2 13-2"/><ellipse cx="91" cy="88" rx="43" ry="13"/><path d="M79 81V55h8v27m15 0V49h8v34M83 48c-13-7 2-16 0-22 14 11 8 19 0 22Zm23-6c-12-8 0-16 0-22 13 11 11 20 0 22ZM35 135c-18 17 100 32 111 0M30 49l-5-9m118 22 12-4M48 29l-7-7m88 9 5-9"/></svg>
}

export default function HomePage() {
  const [open, setOpen] = useState(false)
  const [layer, setLayer] = useState<Layer>(null)
  const [user, setUser] = useState<{ name: string } | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  async function refresh() {
    try {
      const response = await fetch('/api/notebook')
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setUser(data.user); setMessages(data.messages)
    } catch { setError('No pudimos conectar con la libreta. Vuelve a intentarlo.') }
  }
  useEffect(() => { void refresh() }, [])
  useEffect(() => {
    if (!imageFile) { setPreview(''); return }
    const url = URL.createObjectURL(imageFile)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])
  useEffect(() => {
    setError('')
    if (layer) { lastFocus.current = document.activeElement as HTMLElement; dialog.current?.showModal() }
    else { dialog.current?.close(); lastFocus.current?.focus() }
  }, [layer])
  const write = () => { setOpen(true); setLayer(user ? 'write' : 'register') }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const form = new FormData(event.currentTarget)
      form.set('action', layer === 'write' ? 'message' : layer || '')
      if (layer === 'write' && imageFile) form.set('image', imageFile)
      const response = await fetch('/api/notebook', layer === 'write'
        ? { method: 'POST', body: form }
        : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form)) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      await refresh()
      if (layer === 'write') { setText(''); setImageFile(null); setLayer('thanks') } else { setOpen(true); setLayer('write') }
    } catch (err) { setError(err instanceof Error ? err.message : 'Inténtalo de nuevo.') }
    finally { setBusy(false) }
  }
  async function logout() {
    setBusy(true)
    try {
      const res = await fetch('/api/notebook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) })
      if (!res.ok) throw new Error()
      setUser(null); setMessages([]); setLayer(null)
    } catch { setError('No se pudo cerrar la sesión. Inténtalo de nuevo.') }
    finally { setBusy(false) }
  }
  return <main className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#f9f5ed] text-[#27271f]">
    <div className="pointer-events-none absolute inset-0 -z-20 bg-[url('/images/birthday-checker.png')] bg-size-[500px_628px] opacity-65" />
    <div className="pointer-events-none absolute inset-0 -z-10 bg-[#fffaf0]/20" />
    <header className="mx-5 mt-5 flex items-center justify-between gap-3 rounded-full border border-[#fffaf0] bg-[#fffcf5]/90 px-6 py-3 shadow-[0_3px_20px_#415d7610] md:mx-12 md:mt-7 md:px-8">
      <button className="min-h-11 text-left font-serif text-[29px] tracking-[-1.5px]" onClick={() => { setOpen(false); setLayer(null) }}>Amellali<span className="text-[#a62b27]">.</span></button>
      <nav aria-label="Navegación principal" className="flex items-center gap-3 text-sm md:gap-8">
        <button className="hidden min-h-11 sm:block" onClick={() => setLayer('about')}>La libreta</button>
        <span className="hidden h-4 w-px bg-[#cfcabe] sm:block" />
        {user ? <><button className="min-h-11" onClick={() => setLayer('messages')}>Hola, {user.name.split(' ')[0]}</button><button className="min-h-11 text-[#a62b27]" onClick={logout} disabled={busy}>Salir</button></> : <><button className="min-h-11" onClick={() => setLayer('login')}>Iniciar sesión</button><button className="min-h-11 rounded-full border border-[#a62b27] px-5 text-[#a62b27] transition-colors hover:bg-[#a62b27] hover:text-white" onClick={() => setLayer('register')}>Registrarme <span className="ml-2 hidden sm:inline">↗</span></button></>}
      </nav>
    </header>

    <section className="relative mx-auto flex w-full max-w-[1320px] flex-1 flex-col items-center px-5 pb-9 pt-9 md:pt-10">
      <p className="text-center text-[12px] font-medium tracking-[.25em] text-[#414d55]">UN AÑO MÁS. MUCHAS HISTORIAS POR GUARDAR.</p>
      <h1 className="mt-3 text-center font-serif text-[clamp(40px,5.2vw,70px)] leading-[1.06] tracking-[-.055em]">Cumplir años es mejor <em className="font-normal text-[#a62b27]">contigo.</em></h1>
      <p className="mt-4 max-w-[400px] text-center text-sm leading-relaxed text-[#454b4e]">Un pequeño lugar para tus palabras, nuestros recuerdos<br className="hidden sm:block" /> y todo eso bonito que a veces no decimos.</p>

      <div className="relative mt-9 flex min-h-[440px] w-full items-center justify-center md:mt-8 md:min-h-[460px]">
        <div className="absolute left-[7%] top-10 hidden -rotate-12 text-[#a62b27] lg:block"><span className="font-hand text-[29px]">las palabras también<br />son un regalo</span><svg className="ml-24 mt-2 h-20 w-28" viewBox="0 0 120 90" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 4c-10 42 33 66 96 56m-15-10 18 10-14 12" /></svg></div>
        <span className="absolute right-[12%] top-0 hidden rotate-9 font-hand text-[25px] text-[#a62b27] lg:block">un nuevo capítulo ♡</span>
        <div className="absolute bottom-12 right-[8%] hidden rotate-12 lg:block"><svg width="110" height="100" viewBox="0 0 110 100" fill="none" stroke="#a62b27" strokeWidth="2" aria-hidden="true"><path d="M23 45c-34-40 36-52 30-12 24-36 62 5 24 24L45 79 23 45Z"/><path d="m18 82-7 7m74-66 10-7M78 81l6 9"/></svg></div>

        {!open ? <button aria-label="Abrir la libreta de Amellali" onClick={() => setOpen(true)} className="group relative h-[422px] w-[304px] -rotate-6 rounded-r-[15px] rounded-l-sm bg-[#97bad7] p-4 shadow-[12px_19px_26px_#334e5e40,5px_3px_0_#fbf5df,8px_5px_0_#7198b6] transition-transform duration-500 hover:-translate-y-2 hover:rotate-[-3deg] md:h-[444px] md:w-[326px]">
          <span className="absolute inset-y-0 left-0 w-6 border-r border-[#658cab]/40 bg-linear-to-r from-[#638eaf]/60 via-[#aecce2]/50 to-transparent" />
          <span className="absolute inset-3 left-9 rounded-r-lg border border-[#d6e3eb]/60" />
          <span className="absolute -right-1 top-0 h-full w-3 rounded-r-md bg-[#7ea6c3]/60" />
          <span className="absolute inset-x-9 top-12 ml-4 flex h-[293px] -rotate-1 flex-col items-center border border-[#c8bd9f] bg-[#fff9e6] px-3 pt-6 text-[#a62b27] shadow-[2px_3px_3px_#45566b20]">
            <span className="text-[10px] font-medium tracking-[.26em]">ESTA LIBRETA PERTENECE A</span>
            <span className="mt-3 font-serif text-[59px] leading-none tracking-[-3px]">Amellali</span>
            <span className="mt-3 h-px w-32 bg-[#a62b27]/35" />
            <Cake className="mt-0 h-[133px] w-36" />
            <span className="font-hand text-[25px] leading-none">otro año de sentirlo todo.</span>
          </span>
          <span className="absolute bottom-8 left-0 w-full pl-5 text-[10px] tracking-[.24em] text-[#263f54]">RECUERDOS · DESEOS · COSAS BONITAS</span>
          <span className="absolute -right-3 top-[68%] h-16 w-7 bg-[#a62b27] shadow-sm [clip-path:polygon(0_0,100%_0,100%_100%,50%_85%,0_100%)]" />
        </button> : <div className="relative grid min-h-[420px] w-full max-w-[640px] grid-cols-1 overflow-hidden rounded-lg border-8 border-[#90b4d1] bg-[#fff9e6] shadow-[10px_18px_35px_#334e5e40] sm:grid-cols-2">
          <div className="flex flex-col items-center justify-center border-b border-[#c7bfa6] p-7 text-center sm:border-r sm:border-b-0"><p className="text-[12px] tracking-[.2em] text-[#a62b27]">EL NUEVO CAPÍTULO DE</p><h2 className="mt-5 font-serif text-6xl text-[#a62b27]">Amellali</h2><Cake className="h-36 w-40 text-[#a62b27]" /><p className="font-hand text-2xl">Qué suerte coincidir contigo.</p></div>
          <div className="flex flex-col justify-center p-7 text-center"><span className="font-serif text-4xl">Querido tú,</span><p className="my-5 text-sm leading-7">Este cumpleaños quiero guardar algo que dure más que las velas: tus palabras. Un recuerdo, un deseo, una historia nuestra…</p><button className="min-h-12 rounded-full bg-[#a62b27] px-5 text-sm text-[#fff9e6] hover:bg-[#84201d]" onClick={write}>Escribir mi dedicatoria ↗</button><button className="mt-3 min-h-11 text-sm underline underline-offset-4" onClick={() => setOpen(false)}>Cerrar la libreta</button></div>
        </div>}
      </div>
      <button onClick={() => open ? write() : setOpen(true)} className="mt-5 flex min-h-12 items-center gap-4 rounded-full bg-[#a62b27] px-7 text-sm text-[#fff9e6] shadow-[0_4px_10px_#a62b2720] transition hover:-translate-y-0.5 hover:bg-[#84201d]"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-4-2-7-1-10 1Zm0 0v15"/></svg>{open ? 'Dejar unas palabras' : 'Abrir la libreta'}<span className="ml-3">↗</span></button>
      <p className="mt-3 text-[13px] text-[#414d55]">No hace falta un gran regalo. Solo unas palabras tuyas.</p>
    </section>
    <footer className="mx-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#627b8b]/30 py-5 text-[12px] text-[#3e505c] md:mx-12"><span>HECHO DE RECUERDOS Y UN POQUITO DE MAGIA</span><span className="font-hand text-[22px] text-[#a62b27]">Con cariño, Amellali ♡</span><button className="min-h-11" onClick={() => setLayer('about')}>Un cumpleaños para recordar ↗</button></footer>

    <dialog ref={dialog} onCancel={() => setLayer(null)} onClick={event => { if (event.target === event.currentTarget) setLayer(null) }} aria-labelledby="dialog-title" className="fixed inset-0 m-auto max-h-[90svh] w-[calc(100%-32px)] max-w-[465px] overflow-y-auto rounded-sm border border-[#c7bfa6] bg-[#fff9e9] p-7 text-[#27271f] shadow-2xl backdrop:bg-[#20394e]/45 backdrop:backdrop-blur-sm sm:p-10">
      <button aria-label="Cerrar ventana" onClick={() => setLayer(null)} className="absolute right-2 top-2 flex size-11 items-center justify-center text-2xl">×</button>
      <p className="mb-4 text-[12px] tracking-[.22em] text-[#a62b27]">LA LIBRETA DE AMELLALI</p>
      <h2 id="dialog-title" className="mb-5 font-serif text-[39px] leading-tight tracking-[-1px]">{{ login: 'Qué bonito verte.', register: 'Deja tu huella.', write: 'Palabras que se quedan.', messages: 'Tus dedicatorias.', about: 'Un año para recordar.', thanks: 'El mejor regalo.' }[layer || 'about']}</h2>
      {(layer === 'login' || layer === 'register' || layer === 'write') && <form onSubmit={submit} className="flex flex-col gap-4">
        {layer === 'register' && <><p className="text-sm leading-relaxed">Crea tu cuenta para regalarme unas palabras. Tu correo no será público.</p><label className="text-sm">Tu nombre<input autoComplete="name" name="name" required maxLength={80} className="mt-2 min-h-12 w-full border border-[#a49f90] bg-white/50 px-3" placeholder="¿Cómo te llamas?" /></label></>}
        {layer !== 'write' ? <><label className="text-sm">Correo electrónico<input name="email" type="email" autoComplete="email" required className="mt-2 min-h-12 w-full border border-[#a49f90] bg-white/50 px-3" placeholder="hola@tucorreo.com" /></label><label className="text-sm">Contraseña<input name="password" type="password" autoComplete={layer === 'register' ? 'new-password' : 'current-password'} minLength={8} maxLength={128} required className="mt-2 min-h-12 w-full border border-[#a49f90] bg-white/50 px-3" placeholder="Al menos 8 caracteres" /></label></> : <><p className="text-sm leading-relaxed">Un deseo, un recuerdo o algo que quieras decirme. Sólo tú y yo podremos verlo...</p><label className="text-sm">Querida Amellali,<textarea autoFocus name="message" required minLength={5} maxLength={2000} rows={7} value={text} onChange={e => setText(e.target.value)} className="mt-2 w-full resize-y border border-[#a49f90] bg-white/50 p-3 leading-7" placeholder="Hoy quiero desearte…" /></label><span className="text-right text-[12px]">{text.length}/2000</span>
          <label className="text-sm">Añadir una imagen (opcional)<input type="file" accept=".jpg,.jpeg,image/jpeg" className="mt-2 min-h-12 w-full min-w-0 border border-[#a49f90] p-2 text-sm file:mr-3 file:cursor-pointer file:rounded-full file:bg-[#e3edf4] file:px-3 file:py-2" onChange={event => {
            const file = event.target.files?.[0]
            setError('')
            if (file && (!/\.jpe?g$/i.test(file.name) || file.type !== 'image/jpeg' || file.size > 3 * 1024 * 1024)) {
              setError('Elige una imagen JPG o JPEG de hasta 3 MB.'); event.target.value = ''; setImageFile(null); return
            }
            setImageFile(file || null)
          }} /></label><p className="text-sm text-[#454b4e]">JPG o JPEG · Hasta 3 MB. Guardaremos el nombre original completo, aunque sea largo.</p>
          {preview && imageFile && <><DedicationImage key={preview} src={preview} name={imageFile.name} /><button type="button" className="min-h-11 text-sm text-[#a62b27] underline" onClick={() => setImageFile(null)}>Quitar imagen</button></>}
        </>}
        {error && <p role="alert" className="text-sm text-[#a62b27]">{error}</p>}
        <button disabled={busy} className="min-h-12 rounded-full bg-[#a62b27] px-5 text-sm text-[#fff9e6] disabled:opacity-60">{busy ? 'Un momentito…' : layer === 'write' ? 'Guardar mi dedicatoria ↗' : layer === 'login' ? 'Entrar a la libreta ↗' : 'Crear mi cuenta ↗'}</button>
        {layer !== 'write' && <button type="button" className="min-h-11 text-sm underline underline-offset-4" onClick={() => setLayer(layer === 'login' ? 'register' : 'login')}>{layer === 'login' ? '¿Aún no tienes cuenta? Regístrate' : 'Ya tengo cuenta. Iniciar sesión'}</button>}
      </form>}
      {layer === 'thanks' && <div className="text-center"><Cake className="mx-auto h-40 w-40 text-[#a62b27]" /><p className="text-sm leading-7">Tu dedicatoria ya está guardada en la libreta.<br />Gracias por ser parte de este nuevo capítulo.</p><button className="mt-6 min-h-12 rounded-full bg-[#a62b27] px-6 text-sm text-white" onClick={() => setLayer('messages')}>Ver mis palabras ♡</button></div>}
      {layer === 'messages' && <div className="space-y-4">{messages.length ? messages.map(message => <article key={message.id} className="border-b border-[#c7bfa6] pb-4"><p className="whitespace-pre-wrap text-sm leading-7">{message.message}</p>{message.image?.url && <DedicationImage src={message.image.url} name={message.image.name} />}</article>) : <p className="text-sm leading-7">Todavía no has dejado una dedicatoria. Las páginas están esperando tus palabras.</p>}<button className="min-h-12 rounded-full bg-[#a62b27] px-6 text-sm text-white" onClick={write}>Escribir algo bonito ↗</button></div>}
      {layer === 'about' && <><p className="text-sm leading-7">Hay regalos que no se envuelven. Esta libreta es un lugar para guardar lo que de verdad importa: las personas, las historias y el cariño que me acompaña al cumplir un año más.</p><p className="my-5 font-hand text-3xl text-[#a62b27]">Gracias por estar aquí. — Amellali</p><button onClick={write} className="min-h-12 rounded-full bg-[#a62b27] px-6 text-sm text-white">Quiero dejar unas palabras ↗</button></>}
    </dialog>
  </main>
}
