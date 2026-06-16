// ================================================
// TRIVIA GAME — script.js
// Conectado a la API gratuita: opentdb.com
// ================================================


// ------------------------------------------------
// 1. REFERENCIAS AL DOM
// Guardamos los elementos HTML en variables
// para no buscarlos repetidamente con querySelector.
// ------------------------------------------------

// Pantallas
const pantConfig    = document.getElementById("pantalla-config")
const pantJuego     = document.getElementById("pantalla-juego")
const pantResultado = document.getElementById("pantalla-resultado")

// Configuración
const selectCategoria  = document.getElementById("categoria")
const sliderCantidad   = document.getElementById("cantidad")
const labelCantidad    = document.getElementById("cant-label")
const btnsDificultad   = document.querySelectorAll(".dificultad-btn")
const btnIniciar       = document.getElementById("btn-iniciar")

// Juego
const hudProgreso    = document.getElementById("progreso-texto")
const hudPuntaje     = document.getElementById("puntaje-texto")
const barraRelleno   = document.getElementById("barra-relleno")
const temporizador   = document.getElementById("temporizador")
const preguntaTexto  = document.getElementById("pregunta-texto")
const opcionesDiv    = document.getElementById("opciones")
const btnSiguiente   = document.getElementById("btn-siguiente")

// Resultado
const resultadoEmoji      = document.getElementById("resultado-emoji")
const resultadoTitulo     = document.getElementById("resultado-titulo")
const resultadoPuntaje    = document.getElementById("resultado-puntaje")
const resultadoPorcentaje = document.getElementById("resultado-porcentaje")
const resumenDiv          = document.getElementById("resumen")
const btnReiniciar        = document.getElementById("btn-reiniciar")
const btnConfig           = document.getElementById("btn-config")


// ------------------------------------------------
// 2. ESTADO DEL JUEGO
// Todas las variables que cambian durante la partida.
// ------------------------------------------------
let preguntas      = []    // array con las preguntas de la API
let indiceActual   = 0     // pregunta actual
let puntaje        = 0     // respuestas correctas
let dificultad     = "easy"
let intervaloTimer = null  // referencia al setInterval del temporizador
let tiempoRestante = 15    // segundos por pregunta
let historial      = []    // registro de respuestas para el resumen final


// ------------------------------------------------
// 3. CONFIGURACIÓN — interacciones antes de jugar
// ------------------------------------------------

// Slider de cantidad: actualiza el label en tiempo real
sliderCantidad.addEventListener("input", () => {
  labelCantidad.textContent = sliderCantidad.value
})

// Botones de dificultad: uno activo a la vez
btnsDificultad.forEach(btn => {
  btn.addEventListener("click", () => {
    // Quita "activo" de todos los botones
    btnsDificultad.forEach(b => b.classList.remove("activo"))
    // Agrega "activo" solo al que se hizo clic
    btn.classList.add("activo")
    // Guardamos el valor (easy / medium / hard)
    dificultad = btn.dataset.valor
  })
})

// Botón iniciar
btnIniciar.addEventListener("click", iniciarJuego)


// ------------------------------------------------
// 4. LLAMADA A LA API
// opentdb.com devuelve preguntas en JSON.
// Las preguntas vienen con HTML entities (&amp; etc)
// así que usamos decodeHTML() para limpiarlas.
// ------------------------------------------------

async function obtenerPreguntas() {
  const cantidad  = sliderCantidad.value
  const categoria = selectCategoria.value

  // Construimos la URL con los parámetros elegidos
  const url = `https://opentdb.com/api.php?amount=${cantidad}&category=${categoria}&difficulty=${dificultad}&type=multiple`

  try {
    // fetch() hace la petición HTTP — devuelve una Promise
    const respuesta = await fetch(url)
    const data      = await respuesta.json()

    // response_code 0 = éxito
    if (data.response_code === 0) {
      return data.results
    } else {
      alert("No se pudieron cargar las preguntas. Intenta con otra categoría.")
      return []
    }
  } catch (error) {
    alert("Error de conexión. Verifica tu internet.")
    return []
  }
}

// Convierte &amp; → & y otros HTML entities a texto normal
function decodeHTML(text) {
  const parser = new DOMParser()
  const doc    = parser.parseFromString(text, "text/html")
  return doc.documentElement.textContent
}


// ------------------------------------------------
// 5. INICIO DEL JUEGO
// ------------------------------------------------

async function iniciarJuego() {
  btnIniciar.textContent = "Cargando..."
  btnIniciar.disabled    = true

  preguntas    = await obtenerPreguntas()
  indiceActual = 0
  puntaje      = 0
  historial    = []

  btnIniciar.textContent = "¡Jugar! 🚀"
  btnIniciar.disabled    = false

  if (preguntas.length === 0) return

  mostrarPantalla(pantJuego)
  mostrarPregunta()
}


// ------------------------------------------------
// 6. MOSTRAR PREGUNTA
// ------------------------------------------------

function mostrarPregunta() {
  const pregunta = preguntas[indiceActual]

  // Actualizar HUD
  hudProgreso.textContent = `Pregunta ${indiceActual + 1} de ${preguntas.length}`
  hudPuntaje.textContent  = `⭐ ${puntaje}`

  // Actualizar barra de progreso
  const porcentaje = ((indiceActual) / preguntas.length) * 100
  barraRelleno.style.width = `${porcentaje}%`

  // Texto de la pregunta (decodificado)
  preguntaTexto.textContent = decodeHTML(pregunta.question)

  // Mezclamos las opciones: correcta + incorrectas en orden aleatorio
  const todasOpciones = [
    pregunta.correct_answer,
    ...pregunta.incorrect_answers
  ].sort(() => Math.random() - 0.5)   // sort aleatorio

  // Limpiamos opciones anteriores y creamos nuevas
  opcionesDiv.innerHTML = ""
  todasOpciones.forEach(opcion => {
    const btn = document.createElement("button")
    btn.className   = "opcion"
    btn.textContent = decodeHTML(opcion)

    // Al hacer clic, verificamos la respuesta
    btn.addEventListener("click", () => verificarRespuesta(btn, opcion, pregunta.correct_answer))
    opcionesDiv.appendChild(btn)
  })

  // Ocultamos el botón "siguiente" hasta que responda
  btnSiguiente.classList.add("oculto")

  // Iniciamos el temporizador
  iniciarTemporizador()
}


// ------------------------------------------------
// 7. TEMPORIZADOR
// ------------------------------------------------

function iniciarTemporizador() {
  tiempoRestante = 15
  temporizador.textContent = tiempoRestante
  temporizador.className   = "temporizador"

  // Limpiamos cualquier intervalo anterior
  clearInterval(intervaloTimer)

  // setInterval ejecuta la función cada 1000ms (1 segundo)
  intervaloTimer = setInterval(() => {
    tiempoRestante--
    temporizador.textContent = tiempoRestante

    // Cambios de color según urgencia
    if (tiempoRestante <= 5) {
      temporizador.className = "temporizador urgente"
    } else if (tiempoRestante <= 10) {
      temporizador.className = "temporizador advertencia"
    }

    // Tiempo agotado — se marca como incorrecta automáticamente
    if (tiempoRestante <= 0) {
      clearInterval(intervaloTimer)
      tiempoAgotado()
    }
  }, 1000)
}

function detenerTemporizador() {
  clearInterval(intervaloTimer)
}

function tiempoAgotado() {
  // Deshabilita todos los botones
  document.querySelectorAll(".opcion").forEach(btn => btn.disabled = true)

  // Marca la correcta en verde para que el usuario aprenda
  const correcta = preguntas[indiceActual].correct_answer
  document.querySelectorAll(".opcion").forEach(btn => {
    if (decodeHTML(btn.textContent) === decodeHTML(correcta)) {
      btn.classList.add("correcta")
    }
  })

  // Guarda en historial como incorrecta
  historial.push({ pregunta: preguntas[indiceActual].question, correcta: false })

  btnSiguiente.classList.remove("oculto")
}


// ------------------------------------------------
// 8. VERIFICAR RESPUESTA
// ------------------------------------------------

function verificarRespuesta(btnSeleccionado, opcionElegida, respuestaCorrecta) {
  detenerTemporizador()

  // Deshabilita todos los botones para no poder hacer clic de nuevo
  document.querySelectorAll(".opcion").forEach(btn => btn.disabled = true)

  const esCorrecta = opcionElegida === respuestaCorrecta

  if (esCorrecta) {
    btnSeleccionado.classList.add("correcta")
    puntaje++

    // Bonus de puntos por tiempo restante
    puntaje += Math.floor(tiempoRestante / 5)
  } else {
    btnSeleccionado.classList.add("incorrecta")

    // Muestra cuál era la correcta
    document.querySelectorAll(".opcion").forEach(btn => {
      if (btn.textContent === decodeHTML(respuestaCorrecta)) {
        btn.classList.add("correcta")
      }
    })
  }

  // Guardamos en historial para el resumen
  historial.push({
    pregunta: preguntas[indiceActual].question,
    correcta: esCorrecta
  })

  hudPuntaje.textContent = `⭐ ${puntaje}`
  btnSiguiente.classList.remove("oculto")
}


// ------------------------------------------------
// 9. SIGUIENTE PREGUNTA
// ------------------------------------------------

btnSiguiente.addEventListener("click", () => {
  indiceActual++

  if (indiceActual < preguntas.length) {
    mostrarPregunta()
  } else {
    mostrarResultado()
  }
})


// ------------------------------------------------
// 10. RESULTADO FINAL
// ------------------------------------------------

function mostrarResultado() {
  detenerTemporizador()

  const total      = preguntas.length
  const correctas  = historial.filter(h => h.correcta).length
  const porcentaje = Math.round((correctas / total) * 100)

  // Emoji y mensaje según desempeño
  let emoji, titulo
  if      (porcentaje >= 90) { emoji = "🏆"; titulo = "¡Increíble!" }
  else if (porcentaje >= 70) { emoji = "🎉"; titulo = "¡Muy bien!" }
  else if (porcentaje >= 50) { emoji = "😊"; titulo = "¡Nada mal!" }
  else if (porcentaje >= 30) { emoji = "😅"; titulo = "Puedes mejorar" }
  else                       { emoji = "😬"; titulo = "¡Sigue practicando!" }

  resultadoEmoji.textContent      = emoji
  resultadoTitulo.textContent     = titulo
  resultadoPuntaje.textContent    = `${correctas} de ${total} correctas`
  resultadoPorcentaje.textContent = `${porcentaje}%`

  // Resumen de cada pregunta
  resumenDiv.innerHTML = ""
  historial.forEach((item, i) => {
    const div       = document.createElement("div")
    div.className   = `resumen-item ${item.correcta ? "ok" : "fail"}`
    div.textContent = `${item.correcta ? "✓" : "✗"} Pregunta ${i + 1}`
    resumenDiv.appendChild(div)
  })

  mostrarPantalla(pantResultado)
}


// ------------------------------------------------
// 11. REINICIAR
// ------------------------------------------------

// Reinicia con la misma configuración
btnReiniciar.addEventListener("click", iniciarJuego)

// Vuelve a la pantalla de configuración
btnConfig.addEventListener("click", () => {
  detenerTemporizador()
  mostrarPantalla(pantConfig)
})


// ------------------------------------------------
// 12. UTILIDAD — cambiar pantalla activa
// ------------------------------------------------

function mostrarPantalla(pantalla) {
  // Oculta todas las pantallas
  [pantConfig, pantJuego, pantResultado].forEach(p => p.classList.add("oculto"))
  // Muestra solo la que se pide
  pantalla.classList.remove("oculto")
}
