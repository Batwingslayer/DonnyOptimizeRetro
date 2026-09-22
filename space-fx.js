/* Donny Optimize — space-fx.js
   Universal drop-in: cosmic deep-space background + 3D molecule renderer.
   Background attaches behind content automatically.
   Molecule renders into any element with [data-mol] (needs three.js; auto-loaded). */
(function () {
  "use strict";

  /* ---------- COSMIC DEEP-SPACE BACKGROUND ---------- */
  // Drifting nebula blooms, parallax twinkling starfield, occasional comets.
  function cosmos(canvas) {
    if (!canvas || canvas.__cosmos) return function () {};
    canvas.__cosmos = true;
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1, raf = 0, t = 0;
    var layers = [], comets = [], neb = null;

    function buildNebula() {
      var n = document.createElement("canvas");
      n.width = 640; n.height = 640;
      var g = n.getContext("2d");
      var blooms = [
        { x: 200, y: 220, r: 260, c: "157,255,46", a: 0.15 },
        { x: 470, y: 400, r: 300, c: "255,62,165", a: 0.12 },
        { x: 300, y: 520, r: 240, c: "79,209,255", a: 0.12 },
        { x: 520, y: 140, r: 190, c: "120,90,255", a: 0.10 }
      ];
      blooms.forEach(function (b) {
        var rg = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        rg.addColorStop(0, "rgba(" + b.c + "," + b.a + ")");
        rg.addColorStop(0.45, "rgba(" + b.c + "," + b.a * 0.35 + ")");
        rg.addColorStop(1, "rgba(" + b.c + ",0)");
        g.fillStyle = rg;
        g.fillRect(0, 0, 640, 640);
      });
      return n;
    }

    function seedStars() {
      layers = [
        { n: Math.round(W * H / 5200), spd: 0.045, sz: [0.4, 0.9], op: [0.18, 0.45], stars: [] },
        { n: Math.round(W * H / 9000), spd: 0.10, sz: [0.7, 1.5], op: [0.35, 0.75], stars: [] },
        { n: Math.round(W * H / 22000), spd: 0.19, sz: [1.1, 2.2], op: [0.6, 1.0], stars: [] }
      ];
      layers.forEach(function (L) {
        for (var i = 0; i < L.n; i++) {
          var roll = Math.random();
          L.stars.push({
            x: Math.random() * W,
            y: Math.random() * H,
            r: L.sz[0] + Math.random() * (L.sz[1] - L.sz[0]),
            o: L.op[0] + Math.random() * (L.op[1] - L.op[0]),
            ph: Math.random() * Math.PI * 2,
            tw: 0.4 + Math.random() * 1.4,
            col: roll > 0.88 ? "157,255,46" : (roll > 0.8 ? "180,220,255" : (roll > 0.74 ? "255,200,230" : "255,255,255"))
          });
        }
      });
    }

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    }

    function spawnComet() {
      var fromLeft = Math.random() > 0.35;
      comets.push({
        x: fromLeft ? -60 : W + 60,
        y: Math.random() * H * 0.7,
        vx: (fromLeft ? 1 : -1) * (2.6 + Math.random() * 2.4),
        vy: 0.7 + Math.random() * 1.1,
        life: 1,
        col: Math.random() > 0.55 ? "157,255,46" : "255,255,255"
      });
    }

    neb = buildNebula();
    resize();
    window.addEventListener("resize", resize);
    var cometTimer = setInterval(function () { if (Math.random() > 0.35) spawnComet(); }, 3800);

    function loop() {
      t += 1;
      ctx.fillStyle = "#0a0b0d";
      ctx.fillRect(0, 0, W, H);

      // nebula: two slowly drifting, counter-rotating copies
      var scale = Math.max(W, H) / 460;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(W * 0.5 + Math.sin(t * 0.0009) * W * 0.06, H * 0.5 + Math.cos(t * 0.0007) * H * 0.06);
      ctx.rotate(t * 0.00006);
      ctx.globalAlpha = 0.72;
      ctx.drawImage(neb, -320 * scale, -320 * scale, 640 * scale, 640 * scale);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(W * 0.5 - Math.cos(t * 0.0006) * W * 0.08, H * 0.5 - Math.sin(t * 0.0005) * H * 0.07);
      ctx.rotate(-t * 0.00004);
      ctx.globalAlpha = 0.42;
      ctx.drawImage(neb, -300 * scale * 0.8, -300 * scale * 0.8, 600 * scale * 0.8, 600 * scale * 0.8);
      ctx.restore();

      // parallax starfield with twinkle
      for (var li = 0; li < layers.length; li++) {
        var L = layers[li];
        for (var i = 0; i < L.stars.length; i++) {
          var s = L.stars[i];
          s.x -= L.spd;
          s.y += L.spd * 0.35;
          if (s.x < -4) { s.x = W + 4; s.y = Math.random() * H; }
          if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
          var tw = 0.65 + 0.35 * Math.sin(t * 0.02 * s.tw + s.ph);
          ctx.fillStyle = "rgba(" + s.col + "," + (s.o * tw).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
          if (s.r > 1.6) {
            ctx.fillStyle = "rgba(" + s.col + "," + (s.o * tw * 0.12).toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r * 3.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // comets
      for (var c = comets.length - 1; c >= 0; c--) {
        var k = comets[c];
        k.x += k.vx; k.y += k.vy; k.life -= 0.004;
        if (k.life <= 0 || k.x < -120 || k.x > W + 120 || k.y > H + 120) { comets.splice(c, 1); continue; }
        var tailLen = 90;
        var gx = k.x - k.vx * tailLen * 0.11, gy = k.y - k.vy * tailLen * 0.11;
        var lg = ctx.createLinearGradient(k.x, k.y, gx, gy);
        lg.addColorStop(0, "rgba(" + k.col + "," + (0.85 * k.life).toFixed(3) + ")");
        lg.addColorStop(1, "rgba(" + k.col + ",0)");
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(k.x, k.y);
        ctx.lineTo(gx, gy);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255," + (0.9 * k.life).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(k.x, k.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(loop);
    }
    loop();

    return function stop() {
      cancelAnimationFrame(raf);
      clearInterval(cometTimer);
      window.removeEventListener("resize", resize);
    };
  }

  function initCosmos() {
    if (document.querySelector("canvas[data-warp-fx]")) return;
    var canvas = document.createElement("canvas");
    canvas.setAttribute("data-warp-fx", "");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0.95;z-index:0;";
    document.body.insertBefore(canvas, document.body.firstChild);
    document.body.style.background = "#0a0b0d";

    // Reveal the background: make the opaque page shell transparent, lift it above the canvas.
    try {
      var shells = document.querySelectorAll("body > div, x-dc, x-dc > div, [id$='-root']");
      for (var i = 0; i < shells.length; i++) {
        var el = shells[i];
        var bg = getComputedStyle(el).backgroundColor;
        if (bg === "rgb(10, 11, 13)" || bg === "rgb(12, 13, 15)") {
          el.style.background = "transparent";
          if (getComputedStyle(el).position === "static") el.style.position = "relative";
          el.style.zIndex = "1";
        }
      }
    } catch (e) {}

    cosmos(canvas);
  }

  /* ---------- 3D MOLECULE ---------- */
  function loadThree(cb) {
    if (window.THREE) return cb();
    var existing = document.querySelector("script[data-three-fx]");
    if (existing) { existing.addEventListener("load", cb); return; }
    var sc = document.createElement("script");
    sc.setAttribute("data-three-fx", "");
    sc.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    sc.onload = cb;
    document.head.appendChild(sc);
  }

  function renderMolecule(mount) {
    if (mount.getAttribute("data-mol-done")) return;
    if (mount.querySelector("canvas")) { mount.setAttribute("data-mol-done", "1"); return; }
    mount.setAttribute("data-mol-done", "1");
    var THREE = window.THREE;
    var slug = mount.getAttribute("data-mol") || document.title || "molecule";
    var w = mount.clientWidth || 300, h = mount.clientHeight || 184;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 100);
    camera.position.z = 10;
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    var l1 = new THREE.PointLight(0x9dff2e, 1.3, 60); l1.position.set(7, 7, 9); scene.add(l1);
    var l2 = new THREE.PointLight(0xff3ea5, 0.95, 60); l2.position.set(-7, -5, 7); scene.add(l2);
    var l3 = new THREE.PointLight(0x4fd1ff, 0.6, 60); l3.position.set(0, 6, -6); scene.add(l3);

    var seed = 0;
    for (var c = 0; c < slug.length; c++) seed = (seed * 31 + slug.charCodeAt(c)) % 233280;
    function rand() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

    var group = new THREE.Group();
    var palette = [0x9dff2e, 0xff3ea5, 0x4fd1ff, 0xffffff, 0xffb03a];
    var atoms = [];
    var n = 8 + Math.floor(rand() * 6);
    var pos = new THREE.Vector3(0, 0, 0);
    for (var a = 0; a < n; a++) {
      atoms.push(pos.clone());
      var base = (rand() < 0.28 && atoms.length > 2) ? atoms[Math.floor(rand() * atoms.length)] : pos;
      pos = base.clone().add(new THREE.Vector3((rand() - 0.5) * 2.6, (rand() - 0.5) * 2.6, (rand() - 0.5) * 2.6));
    }
    var center = atoms.reduce(function (acc, v) { return acc.add(v.clone()); }, new THREE.Vector3()).multiplyScalar(1 / n);
    atoms.forEach(function (v) { v.sub(center); });

    var bondMat = new THREE.MeshStandardMaterial({ color: 0x3a4a2a, emissive: 0x223318, emissiveIntensity: 0.35, roughness: 0.5, metalness: 0.1 });
    for (var b = 1; b < atoms.length; b++) {
      var best = 0, bd = Infinity;
      for (var j = 0; j < b; j++) { var d = atoms[b].distanceTo(atoms[j]); if (d < bd) { bd = d; best = j; } }
      var A = atoms[b], B = atoms[best];
      var dir = B.clone().sub(A); var len = dir.length();
      var cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len, 12), bondMat);
      cyl.position.copy(A.clone().add(B).multiplyScalar(0.5));
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      group.add(cyl);
    }
    atoms.forEach(function (v) {
      var r = 0.38 + rand() * 0.32;
      var col = palette[Math.floor(rand() * palette.length)];
      var m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 28),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.28, metalness: 0.15 }));
      m.position.copy(v); group.add(m);
      var halo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.5, 16, 16),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.position.copy(v); group.add(halo);
    });
    scene.add(group);
    var maxR = atoms.reduce(function (mx, v) { return Math.max(mx, v.length()); }, 0);
    group.scale.setScalar(Math.min(1.2, 1 / (maxR + 1) * 4.2));

    var rotY = 0, rotX = 0.2, velY = 0.006, dragging = false, lastX = 0, lastY = 0;
    var dom = renderer.domElement;
    mount.style.cursor = "grab"; mount.style.touchAction = "none";
    dom.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; lastY = e.clientY; mount.style.cursor = "grabbing"; });
    window.addEventListener("pointerup", function () { dragging = false; mount.style.cursor = "grab"; });
    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.01; rotX += (e.clientY - lastY) * 0.01;
      lastX = e.clientX; lastY = e.clientY; velY = 0.006;
    });
    function tick() {
      if (!dragging) rotY += velY;
      group.rotation.y = rotY; group.rotation.x = rotX;
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }
    tick();
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        w = mount.clientWidth || w; h = mount.clientHeight || h;
        camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
      }).observe(mount);
    }
  }

  function initMolecules() {
    var mounts = document.querySelectorAll("[data-mol]");
    if (!mounts.length) return;
    loadThree(function () {
      mounts.forEach(function (m) { try { renderMolecule(m); } catch (e) {} });
    });
  }

  window.DonnyFX = { cosmos: cosmos };

  function boot() {
    initCosmos();
    // molecules may mount after the app renders; poll briefly
    var tries = 0;
    (function scan() {
      initMolecules();
      if (tries++ < 40) setTimeout(scan, 250);
    })();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
