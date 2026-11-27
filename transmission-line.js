function bareMicrostripPermittivity(widthToHeight, substratePermittivity) {
  // Keep the fitted shape coefficient within its width-to-height range.
  const fitRatio = Math.min(100, Math.max(0.01, widthToHeight));
  const ratioFourth = fitRatio ** 4;
  const a = 1 + Math.log((ratioFourth + (fitRatio / 52) ** 2) / (ratioFourth + 0.432)) / 49
    + Math.log1p((fitRatio / 18.1) ** 3) / 18.7;
  const b = 0.564 * ((substratePermittivity - 0.9) / (substratePermittivity + 3)) ** 0.053;
  const geometryFactor = (1 + 10 / widthToHeight) ** (-a * b);
  return (substratePermittivity + 1) / 2 + (substratePermittivity - 1) / 2 * geometryFactor;
}

function coatedMicrostripPermittivity(barePermittivity, widthToHeight, maskToWidth, substratePermittivity, coatingPermittivity) {
  if (maskToWidth === 0 || coatingPermittivity === 1 || !Number.isFinite(widthToHeight)) return barePermittivity;

  // Invert the spectral electrostatic potential of a uniform strip charge to estimate
  // the capacitance change from a planar dielectric coating terminated in air.
  let barePotential = 0;
  let coatedPotential = 0;
  const permittivityScale = Math.max(substratePermittivity, coatingPermittivity);
  function integrate(x, logWeight) {
    const substrate = Math.tanh(2 * x / widthToHeight);
    const mask = Math.tanh(2 * x * maskToWidth);
    const upper = (1 + coatingPermittivity * mask) / (1 + mask / coatingPermittivity);
    const sinc = Math.sin(x) / x;
    const kernel = sinc * sinc * substrate * logWeight;
    barePotential += kernel / (substratePermittivity / permittivityScale + substrate / permittivityScale);
    coatedPotential += kernel / (substratePermittivity / permittivityScale + (upper / permittivityScale) * substrate);
  }

  // x = kW/2. Log spacing resolves narrow traces near x = 0, while linear
  // spacing resolves the oscillations of sinc²(x) at higher spatial frequencies.
  const start = Math.max(-700, Math.log(Math.min(widthToHeight, 1)) - 13);
  const steps = Math.ceil(-start / 0.05);
  const step = -start / steps;
  for (let i = 0; i < steps; i++) integrate(Math.exp(start + (i + 0.5) * step), step);
  for (let i = 0; i < 790; i++) {
    const x = 1 + (i + 0.5) * 0.1;
    integrate(x, 0.1 / x);
  }
  return Math.min(permittivityScale, barePermittivity * (barePotential / coatedPotential));
}
