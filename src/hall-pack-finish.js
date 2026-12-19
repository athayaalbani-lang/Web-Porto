const effectUniforms = {
  time: { value: 0 },
};

const fragment = /* glsl */ `
uniform float hallTime;
uniform float hallEffect;
uniform float hallTilt;
uniform float hallStrength;

float hallBand(float value, float center, float width) {
  return 1.0 - smoothstep(0.015, width, abs(value - center));
}

float hallPixel(vec2 cell) {
  return fract(sin(dot(cell, vec2(17.13, 71.97))) * 18437.127);
}

vec3 hallFinish(vec2 uv) {
  vec2 p = uv - vec2(.5, .49);
  float diagonal = uv.x * .74 + uv.y * .47;
  float sweep = fract(hallTime * .39 + .36 + hallEffect * .23 + hallTilt * .17) * 1.58 - .22;
  float seal = 1. - smoothstep(.05, .15, min(uv.y, 1. - uv.y));
  float edge = 1. - smoothstep(.01, .055, min(uv.x, 1. - uv.x));
  float rim = max(seal * .82, edge);
  vec3 gold = vec3(1., .48, .12);
  vec3 mint = vec3(.12, 1., .71);
  vec3 white = vec3(1., .97, .91);
  vec3 shine = vec3(0.);

  if (hallEffect < .5) {
    // A broad emerald reflection and a moving highlight on the medal.
    float band = hallBand(diagonal, sweep, .18);
    float medal = hallBand(length(p), .255, .038);
    float arc = pow(.5 + .5 * cos(atan(p.y, p.x) - hallTime * 2.), 7.);
    shine = mint * band * .85 + white * pow(band, 5.) * .72 + gold * medal * arc * .78;
  } else if (hallEffect < 1.5) {
    // Narrow color bands separate like a prism over the diamond.
    float prism = hallBand(diagonal, sweep - .06, .105);
    shine = vec3(.68, .21, 1.) * prism * .88
      + vec3(.17, .83, 1.) * hallBand(diagonal, sweep + .03, .07) * .83
      + vec3(.76, 1., .25) * hallBand(diagonal, sweep + .12, .065) * .65;
    float diamond = hallBand(abs(p.x) + abs(p.y) * 1.15, .31, .019);
    shine += white * diamond * pow(prism, 2.) * .9;
  } else if (hallEffect < 2.5) {
    // A blue terminal scan with orange status lights.
    float scan = fract(hallTime * .46 + hallTilt * .13) * 1.32 - .16;
    float line = hallBand(uv.y, scan, .033);
    float trail = hallBand(uv.y, scan - .062, .12);
    float terminal = smoothstep(.07, .16, uv.x) * (1. - smoothstep(.82, .93, uv.x));
    float stripes = .6 + .4 * sin(uv.y * 390.);
    shine = vec3(.14, .62, 1.) * (line + trail * stripes * .50) * terminal;
    shine += gold * (line * rim * .85 + hallBand(uv.y, scan + .08, .06) * .29);
  } else if (hallEffect < 3.5) {
    // Lime pixels wake up in small clusters instead of a full-screen flash.
    vec2 grid = uv * vec2(31., 46.);
    vec2 cell = floor(grid);
    float seed = hallPixel(cell);
    float clock = floor(hallTime * 4.);
    float pulse = step(.75, hallPixel(cell + vec2(clock * .19, clock * -.23)));
    float dotShape = step(.25, fract(grid.x)) * step(fract(grid.x), .76)
      * step(.25, fract(grid.y)) * step(fract(grid.y), .76);
    float cluster = hallBand(uv.y + .13 * seed, sweep, .28);
    shine = vec3(.62, 1., .13) * dotShape * pulse * cluster * 1.45;
    shine += vec3(.30, .69, .13) * hallBand(diagonal, sweep, .25) * .34;
  } else {
    // A mint halo with a warm glint running around the badge.
    float ring = hallBand(length(p), .255, .029);
    float arc = pow(.5 + .5 * cos(atan(p.y, p.x) + hallTime * 2.15), 5.);
    float veil = hallBand(uv.x - uv.y * .34, sweep - .22, .29);
    shine = mint * ring * (.24 + arc * .82) + gold * ring * arc * .85;
    shine += vec3(.22, .89, .86) * veil * .42 + white * pow(veil, 5.) * .20;
  }
  return (shine + white * rim * hallBand(diagonal, sweep, .14) * .38) * hallStrength;
}
`;

export function addPackFinish(material, effect, strength) {
  const tilt = { value: 0 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.hallTime = effectUniforms.time;
    shader.uniforms.hallEffect = { value: effect };
    shader.uniforms.hallTilt = tilt;
    shader.uniforms.hallStrength = { value: strength };
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${fragment}\nvoid main() {`)
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
        'gl_FragColor = vec4( outgoingLight + hallFinish(vUv), diffuseColor.a );');
  };
  return tilt;
}

export function setPackFinishTime(seconds) {
  effectUniforms.time.value = seconds;
}
