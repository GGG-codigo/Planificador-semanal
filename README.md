# Planificador Semanal

Aplicacion web para organizar tu semana de forma visual. Permite agregar actividades por dia, categorizarlas, marcarlas como completadas y exportar tu planificacion como imagen PNG.

Construida con HTML, CSS y JavaScript vanilla — sin frameworks ni dependencias de build.

## Caracteristicas

- **Grilla semanal** — vista de 7 dias con actividades ordenadas por horario
- **5 categorias** — Estudio, Trabajo, Ejercicio, Descanso y Personal, cada una con su color
- **Resumen de horas** — chips en el header que muestran las horas totales por categoria
- **Marcar completadas** — switch neumorfico en cada tarjeta para indicar progreso
- **Tema claro / oscuro** — toggle que respeta la preferencia del sistema y guarda la eleccion
- **Exportar como imagen** — genera un PNG limpio de tu semana usando html2canvas
- **Persistencia local** — los datos se guardan en `localStorage`
- **Responsive** — se adapta a desktop, tablet y movil
- **Accesible** — soporte para navegacion con teclado y `aria` labels

## Estructura del proyecto

```
Planificador-semanal/
├── planificador-semanal.html   # Estructura HTML
├── styles.css                  # Estilos (tema claro, oscuro, neumorfismo, responsive)
├── app.js                      # Logica (estado, render, CRUD, export, tema)
└── README.md
```

## Como usar

1. Abrir `planificador-semanal.html` en el navegador
2. Completar el formulario con la actividad, dia, horario y categoria
3. Hacer clic en **+ Agregar**
4. Usar el switch de cada tarjeta para marcar actividades completadas
5. Usar el boton de sol/luna para cambiar entre tema claro y oscuro
6. Hacer clic en **Exportar como imagen** para descargar tu semana como PNG

## Tecnologias

- HTML5
- CSS3 (variables CSS, grid, flexbox, diseño neumorfico)
- JavaScript vanilla (ES6+)
- [html2canvas](https://html2canvas.hertzen.com/) — para la exportacion a imagen
- Google Fonts — Space Grotesk e Inter
