"use client";

import { useRef, useEffect, useCallback, useState } from "react";

/* ═══════════════════════════════════════════════════════════════
   LIQUID ORB — WebGL Fragment Shader
   Google-colored fluid metaball orb that reacts to mouse movement
   ═══════════════════════════════════════════════════════════════ */

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;         // normalized mouse [0..1]
  uniform float u_mouse_speed;  // mouse velocity magnitude
  uniform float u_state;        // 0=idle, 1=thinking, 2=hover

  #define PI 3.14159265359

  // Smooth noise
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p *= 2.0;
      amplitude *= 0.5;
    }
    return value;
  }

  // SDF for a smooth sphere with displacement
  float sdSphere(vec2 p, float r) {
    return length(p) - r;
  }

  // Smooth min for metaball blending
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution;
    vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);

    float t = u_time;

    // Mouse influence
    vec2 mouse = (u_mouse - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);

    // ── Main orb body ──
    float distort_speed = u_state > 0.5 ? 3.0 : 1.0;
    float distort_amt = 0.05 + u_mouse_speed * 0.1;

    // Organic displacement using layered noise
    float n1 = fbm(p * 3.0 + t * 0.25 * distort_speed);
    float n2 = fbm(p * 5.0 - t * 0.18 * distort_speed + 10.0);
    float n3 = fbm(p * 2.0 + vec2(t * 0.12, -t * 0.08));
    float displacement = (n1 - 0.5) * distort_amt + (n2 - 0.5) * distort_amt * 0.5;

    // Base radius with breathing
    float base_radius = 0.28 + sin(t * 0.7) * 0.012;

    // Main blob
    float d1 = sdSphere(p, base_radius) + displacement;

    // Secondary satellite blobs that orbit
    float angle1 = t * 0.5;
    float angle2 = t * 0.4 + PI * 0.66;
    float angle3 = t * 0.3 + PI * 1.33;

    vec2 sat1 = vec2(cos(angle1), sin(angle1)) * 0.18;
    vec2 sat2 = vec2(cos(angle2), sin(angle2)) * 0.22;
    vec2 sat3 = vec2(cos(angle3), sin(angle3)) * 0.15;

    float d2 = sdSphere(p - sat1, 0.08 + sin(t * 1.0) * 0.015);
    float d3 = sdSphere(p - sat2, 0.06 + sin(t * 0.8 + 1.0) * 0.012);
    float d4 = sdSphere(p - sat3, 0.07 + cos(t * 0.9) * 0.012);

    // Mouse-attracted blob
    vec2 mouseBlob = mouse * 0.7;
    float d5 = sdSphere(p - mouseBlob, 0.09 + u_mouse_speed * 0.04);

    // Merge all blobs with smooth minimum
    float k = 0.15;
    float d = d1;
    d = smin(d, d2, k);
    d = smin(d, d3, k);
    d = smin(d, d4, k);
    d = smin(d, d5, k * 1.2);

    // ── Coloring (Google palette) ──
    float angle = atan(p.y, p.x);
    float colorNoise = fbm(p * 4.0 + t * 0.15);

    // Google-Antigravity color palette
    vec3 col1 = vec3(0.26, 0.52, 0.96);   // Google Blue #4285f4
    vec3 col2 = vec3(0.66, 0.33, 0.97);   // Purple #a855f7
    vec3 col3 = vec3(0.92, 0.26, 0.21);   // Google Red #ea4335
    vec3 col4 = vec3(0.98, 0.74, 0.02);   // Google Yellow #fbbc04
    vec3 col5 = vec3(0.20, 0.66, 0.33);   // Google Green #34a853

    float gradientAngle = angle / PI * 0.5 + 0.5 + t * 0.04;
    float gradientMix = fract(gradientAngle + colorNoise * 0.25);

    vec3 color;
    if (gradientMix < 0.2) {
      color = mix(col1, col2, gradientMix * 5.0);
    } else if (gradientMix < 0.4) {
      color = mix(col2, col3, (gradientMix - 0.2) * 5.0);
    } else if (gradientMix < 0.6) {
      color = mix(col3, col4, (gradientMix - 0.4) * 5.0);
    } else if (gradientMix < 0.8) {
      color = mix(col4, col5, (gradientMix - 0.6) * 5.0);
    } else {
      color = mix(col5, col1, (gradientMix - 0.8) * 5.0);
    }

    // Brightness based on noise for depth illusion
    float brightness = 0.75 + n3 * 0.4;
    color *= brightness;

    // Specular highlight (fake 3D lighting)
    vec2 lightDir = normalize(vec2(-0.4, 0.6));
    float spec = pow(max(dot(normalize(p), lightDir), 0.0), 10.0) * 0.45;
    color += vec3(spec);

    // Fresnel-like rim glow
    float rim = smoothstep(0.0, -0.08, d) * smoothstep(-0.15, -0.03, d);
    color += vec3(0.26, 0.52, 0.96) * rim * 0.5;

    // ── Shape alpha ──
    float alpha = 1.0 - smoothstep(-0.01, 0.01, d);

    // Soft outer glow
    float glow = exp(-d * 14.0) * 0.3;
    vec3 glowColor = mix(col1, col2, sin(t * 0.25) * 0.5 + 0.5) * glow;

    // Secondary shimmer glow ring
    float ring1 = abs(d + 0.05);
    float ringGlow = exp(-ring1 * 35.0) * 0.12;
    vec3 ringColor = col1 * ringGlow;

    // ── Composite ──
    vec3 bg = vec3(0.0);
    vec3 final_color = bg;
    final_color += glowColor;
    final_color += ringColor;
    final_color = mix(final_color, color, alpha);

    // Vignette
    float vig = 1.0 - length(uv - 0.5) * 0.5;
    final_color *= vig;

    gl_FragColor = vec4(final_color, max(alpha, glow + ringGlow));
  }
`;

interface LiquidOrbProps {
  size?: number;
  state?: "idle" | "thinking" | "hover";
  className?: string;
  style?: React.CSSProperties;
}

export default function LiquidOrb({
  size = 340,
  state = "idle",
  className = "",
  style = {},
}: LiquidOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const programRef = useRef<WebGLProgram | null>(null);
  const animRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, speed: 0 });
  const stateRef = useRef(0);
  const startTimeRef = useRef(Date.now());

  // Update state ref
  useEffect(() => {
    stateRef.current = state === "thinking" ? 1 : state === "hover" ? 2 : 0;
  }, [state]);

  // Mouse tracking (global — reacts to movement across the entire screen)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth;
      const ny = 1.0 - e.clientY / window.innerHeight;
      const dx = nx - mouseRef.current.tx;
      const dy = ny - mouseRef.current.ty;
      mouseRef.current.speed = Math.min(Math.sqrt(dx * dx + dy * dy) * 8, 1.0);
      mouseRef.current.tx = nx;
      mouseRef.current.ty = ny;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const initGL = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });
    if (!gl) return;

    glRef.current = gl;

    // Compile shaders
    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, VERTEX_SHADER);
    gl.compileShader(vs);

    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, FRAGMENT_SHADER);
    gl.compileShader(fs);

    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      console.error("Fragment shader error:", gl.getShaderInfoLog(fs));
      return;
    }

    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);
    programRef.current = program;

    // Full-screen quad
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1,
      -1, 1, 1, -1, 1, 1,
    ]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    startTimeRef.current = Date.now();
  }, [size]);

  // Animation loop
  useEffect(() => {
    initGL();

    const render = () => {
      const gl = glRef.current;
      const program = programRef.current;
      if (!gl || !program) return;

      // Lerp mouse for smooth following
      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;
      m.speed *= 0.95;

      const t = (Date.now() - startTimeRef.current) / 1000;

      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);

      const res = gl.getUniformLocation(program, "u_resolution");
      const time = gl.getUniformLocation(program, "u_time");
      const mouse = gl.getUniformLocation(program, "u_mouse");
      const mouseSpeed = gl.getUniformLocation(program, "u_mouse_speed");
      const stateU = gl.getUniformLocation(program, "u_state");

      gl.uniform2f(res, gl.canvas.width, gl.canvas.height);
      gl.uniform1f(time, t);
      gl.uniform2f(mouse, m.x, m.y);
      gl.uniform1f(mouseSpeed, m.speed);
      gl.uniform1f(stateU, stateRef.current);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [initGL]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: size,
        height: size,
        ...style,
      }}
    />
  );
}
