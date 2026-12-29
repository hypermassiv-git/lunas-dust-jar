/** Glowing grains of DUST, drawn as soft points of light. Shared by the home page's opening and the jar on the other pages. */
export const TINTS = [[255, 190, 84], [255, 214, 138], [244, 140, 240], [172, 122, 255], [255, 240, 214]];
/** The same light in Neverland's icy Infinite Lock blue. */
export const COLD = [[125, 190, 255], [199, 222, 255], [92, 150, 255], [130, 215, 255], [245, 249, 255]];

const VERT = `attribute vec2 p;attribute float s;attribute vec4 c;uniform vec2 v;varying vec4 k;
void main(){gl_Position=vec4(p.x/v.x*2.-1.,1.-p.y/v.y*2.,0,1);gl_PointSize=s;k=c;}`;
// A bright heart in a wide, soft halo, added to whatever is behind it, so grains glow where they gather.
const FRAG = `precision mediump float;varying vec4 k;
void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float e=1.-d;
float a=(exp(-d*d*26.)+.13*e*e)*k.a;gl_FragColor=vec4(k.rgb*a,a*.35);}`;

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const smooth = (a: number, b: number, n: number) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t); };
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sets a canvas up to draw `data` as grains, seven numbers each: x, y, size, r, g, b, a. Returns the uniform for its size. */
export function grainCanvas(gl: WebGLRenderingContext, data: Float32Array) {
  const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  for (const [name, size, at] of [["p", 2, 0], ["s", 1, 8], ["c", 4, 12]] as const) {
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, at);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  return gl.getUniformLocation(prog, "v");
}

/** Hands a canvas's graphics memory back once its page has gone. Browsers only allow a few of these at a time. */
export function letGo(gl: WebGLRenderingContext) {
  // React can re-run an effect on a canvas that's still on the page, so check that it really left.
  setTimeout(() => { if (!(gl.canvas as HTMLCanvasElement).isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext(); });
}
