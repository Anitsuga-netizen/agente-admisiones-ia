import { useEffect, useRef, useState } from 'react'

const PASOS = [
  { id: 'nombre', label: 'Nombre', pregunta: '¿Cómo te llamás?' },
  { id: 'carrera', label: 'Carrera', pregunta: '¿Qué carrera te interesa?',
    opciones: ['Administración de Empresas', 'Ciencia de Datos e IA', 'Diseño', 'Marketing'] },
  { id: 'modalidad', label: 'Modalidad', pregunta: '¿Qué modalidad preferís?',
    opciones: ['Presencial', 'Virtual', 'Híbrida'] },
  { id: 'secundario', label: 'Secundario', pregunta: '¿En qué estado está tu secundario?',
    opciones: ['Completo', 'Debo materias', 'Cursando último año'] },
  { id: 'email', label: 'Email', pregunta: '¿A qué email te contactamos?' },
]

const FAQ = [
  [/\bbecas?\b/i, 'Hay becas por mérito académico y por situación particular. Admisiones confirma requisitos y cupos.'],
  [/\b(arancel|aranceles|precio|cuota|cu[aá]nto)\b/i, 'Los aranceles dependen de la carrera y la modalidad. Un asesor te envía el valor vigente.'],
  [/\b(requisitos?|documentos?)\b/i, 'En general: DNI, título o constancia del secundario y una foto carnet.'],
  [/\b(fechas?|cu[aá]ndo|inscripci[oó]n)\b/i, 'La inscripción de esta demo está abierta. Las fechas oficiales las confirma Admisiones.'],
]

const INICIO = [
  { de: 'agente', texto: 'Hola, soy el asistente de admisiones. Te hago 5 preguntas y armo tu preevaluación. También podés consultarme por becas, aranceles, requisitos o fechas.' },
  { de: 'agente', texto: PASOS[0].pregunta },
]

const normalizar = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function resultado(d) {
  const estado = {
    'Completo': 'Perfil apto para iniciar la inscripción.',
    'Debo materias': 'Podés preinscribirte de forma condicional hasta aprobar las materias pendientes.',
    'Cursando último año': 'Podés reservar tu lugar y presentar el título al egresar.',
  }[d.secundario]
  const doc = d.secundario === 'Completo' ? 'título secundario' : 'constancia del secundario'
  return `${d.nombre}, este es tu resultado: ${estado} Prepará DNI, ${doc} y foto carnet. Un asesor debería escribirte a ${d.email} (demo: no se envía ningún dato).`
}

export default function App() {
  const [mensajes, setMensajes] = useState(INICIO)
  const [datos, setDatos] = useState({})
  const [texto, setTexto] = useState('')
  const fin = useRef(null)

  const paso = PASOS.find((p) => !datos[p.id])
  const completos = Object.keys(datos).length

  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'nearest' })
  }, [mensajes])

  function responder(entrada) {
    const valor = entrada.trim()
    if (!valor) return
    const nuevos = [{ de: 'usuario', texto: valor }]
    const decir = (t) => nuevos.push({ de: 'agente', texto: t })
    const faq = FAQ.find(([patron]) => patron.test(valor))
    let dato = valor

    if (paso?.opciones) {
      dato = paso.opciones.find((o) => normalizar(o) === normalizar(valor))
    } else if (paso?.id === 'email') {
      dato = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? valor : null
    } else if (paso?.id === 'nombre') {
      dato = /^[\p{L}' -]{2,50}$/u.test(valor) ? valor : null
    }

    if (faq) {
      decir(faq[1])
      if (paso) decir(paso.pregunta)
    } else if (!paso) {
      decir('Tu preevaluación ya está lista. Podés consultarme por becas, aranceles, requisitos o fechas.')
    } else if (!dato) {
      decir(
        paso.opciones ? 'Elegí una de las opciones de abajo.'
        : paso.id === 'email' ? 'Ese email no parece válido. Probá con el formato nombre@dominio.com.'
        : 'Escribí solo tu nombre, por favor.'
      )
    } else {
      const actualizados = { ...datos, [paso.id]: dato }
      setDatos(actualizados)
      const siguiente = PASOS.find((p) => !actualizados[p.id])
      decir(siguiente ? siguiente.pregunta : resultado(actualizados))
    }

    setMensajes((m) => [...m, ...nuevos])
    setTexto('')
  }

  function reiniciar() {
    setMensajes(INICIO)
    setDatos({})
    setTexto('')
  }

  const titulo = { fontFamily: "'Bricolage Grotesque', sans-serif" }

  return (
    <main className="max-w-5xl mx-auto p-4 md:p-8">
      <h1 style={titulo} className="text-3xl md:text-5xl font-extrabold">Agente de Admisiones IA</h1>
      <p className="mt-2 mb-6 text-lg">Consultá y preinscribite en pocos minutos.</p>

      <div className="grid md:grid-cols-[1fr_300px] gap-4">
        <section className="bg-white rounded-2xl p-4 flex flex-col h-[70vh]">
          <div className="flex-1 overflow-y-auto space-y-3" aria-live="polite">
            {mensajes.map((m, i) => (
              <p key={i} className={`w-fit max-w-[85%] rounded-2xl px-4 py-2 break-words ${
                m.de === 'usuario' ? 'ml-auto bg-[#14213D] text-white' : 'bg-[#EEF1F7]'
              }`}>{m.texto}</p>
            ))}
            <div ref={fin} />
          </div>

          {paso?.opciones && (
            <div className="flex flex-wrap gap-2 pt-3">
              {paso.opciones.map((o) => (
                <button key={o} onClick={() => responder(o)}
                  className="border-2 border-[#14213D] rounded-full px-3 py-1 font-semibold hover:bg-[#FFB703]">
                  {o}
                </button>
              ))}
            </div>
          )}

          <form className="flex gap-2 pt-3" onSubmit={(e) => { e.preventDefault(); responder(texto) }}>
            <input value={texto} onChange={(e) => setTexto(e.target.value)}
              aria-label="Tu mensaje" placeholder="Escribí tu respuesta o consulta"
              className="flex-1 min-w-0 border border-slate-300 rounded-xl px-3 py-2" />
            <button className="bg-[#FFB703] rounded-xl px-4 font-semibold">Enviar</button>
          </form>
        </section>

        <aside className="bg-[#14213D] text-white rounded-2xl p-5 h-fit">
          <h2 style={titulo} className="text-xl font-semibold">Tu expediente</h2>
          <p className="text-sm mt-1">{completos} de {PASOS.length} datos completos</p>
          <progress value={completos} max={PASOS.length} className="w-full h-2 mt-2 accent-[#FFB703]" />
          <dl className="mt-4 space-y-3">
            {PASOS.map((p) => (
              <div key={p.id}>
                <dt className="text-sm text-slate-300">{p.label}</dt>
                <dd className="font-semibold break-words">{datos[p.id] || 'Pendiente'}</dd>
              </div>
            ))}
          </dl>
          <button onClick={reiniciar} className="mt-5 underline">Empezar de nuevo</button>
        </aside>
      </div>
    </main>
  )
}
