# 🧠 Trivia Game

Juego de preguntas y respuestas construido con HTML, CSS y JavaScript puro. Conectado a la API gratuita de Open Trivia DB — sin instalaciones, sin API key, abre y juega.

---

## 🖥️ Demo

```
┌─────────────────────────────────────┐
│  🧠 Trivia                          │
│  Pon a prueba tu conocimiento       │
│                                     │
│  Categoría: 🎮 Videojuegos          │
│  Dificultad: [Fácil] [Media] [Dif]  │
│  Preguntas: ──●────────── 10        │
│                                     │
│         [ ¡Jugar! 🚀 ]              │
└─────────────────────────────────────┘

Pregunta 3 de 10                ⭐ 12
████████░░░░░░░░░░░░  30%

        🕐 11

¿En qué año se lanzó Minecraft?

  [ 2009 ]
  [ 2011 ]  ✓ ← respuesta correcta
  [ 2013 ]
  [ 2007 ]
```

---

## ✨ Características

- 10 categorías disponibles (videojuegos, historia, ciencia, películas y más)
- 3 niveles de dificultad: fácil, media y difícil
- Slider para elegir entre 5 y 20 preguntas
- Temporizador de 15 segundos por pregunta
- Bonus de puntos por responder rápido
- Si se acaba el tiempo, muestra la respuesta correcta
- Resumen de aciertos y fallos al finalizar
- Opción de reiniciar o cambiar configuración

---

## 🚀 Cómo ejecutarlo

No necesita instalación ni API key.

**1. Clona el repositorio**
```bash
git clone https://github.com/JonathanRTP/trivia-game.git
cd trivia-game
```

**2. Abre el juego**

Abre `index.html` directamente en tu navegador. ¡Listo!

> ⚠️ Necesitas conexión a internet para cargar las preguntas desde la API.

---

## 🗂️ Categorías disponibles

| Emoji | Categoría |
|---|---|
| 🌍 | Conocimiento General |
| 🎮 | Videojuegos |
| 📜 | Historia |
| 🔬 | Ciencia y Naturaleza |
| 🎬 | Películas |
| 🎵 | Música |
| 💻 | Computación |
| 📺 | Televisión |
| 🐾 | Animales |

---

## 📁 Estructura del proyecto

```
trivia-game/
├── index.html   # Estructura HTML y pantallas del juego
├── styles.css   # Estilos y animaciones
├── script.js    # Lógica del juego y conexión a la API
└── README.md    # Este archivo
```

---

## 🔌 API utilizada

[Open Trivia DB](https://opentdb.com) — gratuita, sin registro, sin API key.

```
https://opentdb.com/api.php?amount=10&category=21&difficulty=easy&type=multiple
```

---

## 🧠 Conceptos de JavaScript utilizados

- Consumo de API REST con `fetch` y `async/await`
- Manipulación del DOM (`querySelector`, `createElement`, `classList`)
- Temporizador con `setInterval` y `clearInterval`
- Eventos (`addEventListener`)
- Métodos de array (`filter`, `forEach`, `sort`)
- Decodificación de HTML entities con `DOMParser`

---

## 👤 Autor

**Jonathan Restrepo** — [github.com/JonathanRTP](https://github.com/JonathanRTP)
