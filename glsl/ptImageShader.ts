const PtImageShader = {
  uniforms: {},

  vertexShader: /* glsl */ `
    varying vec2 vUv;

    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,

  fragmentShader: /* glsl */ `
    uniform float rate;
    uniform float time;
    uniform float brightness;
    uniform float contrast;

    varying vec2 vUv;

    void main(void) {
      vec4 dest = vec4(1.0, 0.0, 0.0, 1.0);
      
      dest.rgb += brightness;
      dest.rgb = (dest.rgb - 0.5) / (1.0 - contrast) + 0.5;

      gl_FragColor = dest;
    }`,
}

export { PtImageShader }
