/**
 * assets/dotted-surface.js
 * ------------------------------------------------------------------
 * Fondo animado: una superficie de puntos que ondula, detrás de todo
 * el contenido.
 *
 * Es un port a JS plano del componente "Dotted Surface" (React + Three.js).
 * Se mantiene su matemática tal cual —grilla de 40 x 60 puntos separados
 * 150 unidades, altura animada con dos ondas seno, cámara en perspectiva
 * de 60° parada en (0, 355, 1220)— pero proyectada a mano sobre un canvas
 * 2D en vez de WebGL. Motivo: el proyecto no tiene build ni dependencias,
 * y para una nube de puntos planos (sin luces, texturas ni materiales)
 * traer una librería 3D de ~600 KB no cambia el resultado en pantalla.
 *
 * Tres cosas que acá se hacen distinto que en el componente original:
 *
 *  1. Los colores de vértice del original se cargan como 0-255 en un
 *     buffer que Three.js espera en rango 0-1, así que terminan
 *     recortados a blanco puro. Acá el color se define una sola vez, en
 *     el rango correcto, y sale del mismo violeta de la interfaz.
 *  2. El original guarda el id de la animación una única vez, pero
 *     requestAnimationFrame devuelve uno nuevo por cuadro: al
 *     desmontarse cancela un id viejo y el bucle sigue corriendo. Acá el
 *     id se mantiene siempre actualizado.
 *  3. Los puntos lejanos se desvanecen hacia transparente en vez de
 *     hacia el blanco de la niebla original, que sobre un fondo oscuro
 *     haría lo contrario de lo que se espera (aclararlos).
 *
 * Además respeta "prefers-reduced-motion" (dibuja un cuadro fijo, sin
 * movimiento), se pausa solo cuando la pestaña no está visible, y si el
 * navegador no puede darle un canvas simplemente no hace nada: el sitio
 * se ve igual, sin fondo.
 */
(function (global) {
  "use strict";

  var DEFAULTS = {
    // El original usa 40 x 60 separados 150. Acá la grilla es más densa y
    // un poco más junta: como buena parte de los puntos queda detrás de la
    // cámara o se pierde por la perspectiva, con los valores originales la
    // superficie se lee como puntos sueltos en vez de como un plano.
    amountX: 72,
    amountY: 72,
    separation: 118,
    size: 8,              // tamaño base del punto, como el material original
    opacity: 0.5,
    color: [150, 156, 205], // violeta apagado, de la familia del acento
    fov: 60,
    cameraY: 355,
    cameraZ: 1220,
    speed: 0.1,           // cuánto avanza la onda por cuadro
    waveHeight: 50,
    fadeNear: 1600,       // a partir de acá los puntos empiezan a apagarse
    fadeFar: 7000         // acá ya son invisibles
  };

  function start(userOptions) {
    var o = Object.assign({}, DEFAULTS, userOptions || {});

    var canvas = document.createElement("canvas");
    canvas.className = "dotted-surface";
    canvas.setAttribute("aria-hidden", "true");

    var ctx = null;
    try {
      ctx = canvas.getContext("2d");
    } catch (e) {
      return null;
    }
    if (!ctx) return null;

    document.body.insertBefore(canvas, document.body.firstChild);

    var width = 0, height = 0, dpr = 1;
    var count = 0;
    var animationId = null;
    var running = false;

    var reduceMotion = global.matchMedia
      ? global.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

    function resize() {
      // Se limita el devicePixelRatio a 2: más allá de eso el costo por
      // cuadro sube mucho y la diferencia visual en puntos de pocos
      // píxeles no se percibe.
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      width = global.innerWidth;
      height = global.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      var halfX = (o.amountX * o.separation) / 2;
      var halfY = (o.amountY * o.separation) / 2;

      // Distancia focal vertical, igual que una cámara en perspectiva de
      // Three.js: 1 / tan(fov/2).
      var f = 1 / Math.tan((o.fov * Math.PI) / 360);
      var aspect = width / height;
      // Three.js escala el tamaño del punto por (altura/2) / distancia
      // cuando sizeAttenuation está activo. Se replica igual.
      var sizeScale = (height / 2) * o.size;

      var colorPrefix = "rgba(" + o.color[0] + "," + o.color[1] + "," + o.color[2] + ",";

      for (var ix = 0; ix < o.amountX; ix++) {
        var x = ix * o.separation - halfX;
        for (var iy = 0; iy < o.amountY; iy++) {
          var z = iy * o.separation - halfY;

          // Profundidad respecto de la cámara, que mira hacia -Z.
          var d = o.cameraZ - z;
          if (d <= 1) continue; // detrás de la cámara o sobre el plano cercano

          var y =
            Math.sin((ix + count) * 0.3) * o.waveHeight +
            Math.sin((iy + count) * 0.5) * o.waveHeight;

          var ndcX = ((x / d) * f) / aspect;
          var ndcY = ((y - o.cameraY) / d) * f;

          var sx = (ndcX * 0.5 + 0.5) * width;
          var sy = (0.5 - ndcY * 0.5) * height;

          if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

          var r = sizeScale / d / 2;
          if (r < 0.18) continue; // demasiado chico para aportar algo

          var fade = 1;
          if (d > o.fadeNear) {
            fade = 1 - (d - o.fadeNear) / (o.fadeFar - o.fadeNear);
            if (fade <= 0.01) continue;
          }

          ctx.fillStyle = colorPrefix + (o.opacity * fade).toFixed(3) + ")";

          if (r <= 1.2) {
            // A este tamaño un cuadrado y un círculo son indistinguibles,
            // y fillRect es bastante más barato que arc().
            ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
          } else {
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, 6.283185307179586);
            ctx.fill();
          }
        }
      }
    }

    function frame() {
      count += o.speed;
      draw();
      animationId = global.requestAnimationFrame(frame);
    }

    function play() {
      if (running) return;
      if (reduceMotion && reduceMotion.matches) {
        draw(); // un cuadro fijo: se ve la superficie, pero no se mueve
        return;
      }
      running = true;
      animationId = global.requestAnimationFrame(frame);
    }

    function pause() {
      running = false;
      if (animationId !== null) {
        global.cancelAnimationFrame(animationId);
        animationId = null;
      }
    }

    function onResize() {
      resize();
      if (!running) draw();
    }

    function onVisibility() {
      // Sin esto el bucle sigue corriendo con la pestaña en segundo plano,
      // gastando batería para dibujar algo que nadie está viendo.
      if (document.hidden) pause();
      else play();
    }

    function onMotionPreferenceChange() {
      pause();
      play();
    }

    resize();
    global.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduceMotion) {
      if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onMotionPreferenceChange);
      else if (reduceMotion.addListener) reduceMotion.addListener(onMotionPreferenceChange);
    }
    play();

    return {
      destroy: function () {
        pause();
        global.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
        if (reduceMotion) {
          if (reduceMotion.removeEventListener) reduceMotion.removeEventListener("change", onMotionPreferenceChange);
          else if (reduceMotion.removeListener) reduceMotion.removeListener(onMotionPreferenceChange);
        }
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  global.DottedSurface = { start: start, defaults: DEFAULTS };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { start(); });
  } else {
    start();
  }
})(window);
