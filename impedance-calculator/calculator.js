(() => {
  const calculator = document.querySelector("[data-impedance-calculator]");
  if (!calculator) return;

  const lengthScales = { mm: 1, um: 0.001, mil: 0.0254 };
  const vacuumImpedance = 376.730313668;

  const unitSelect = (id, label) => `
    <select id="${id}" aria-label="${label}">
      ${Object.keys(lengthScales).map((unit) =>
        `<option value="${unit}"${unit === "um" ? " selected" : ""}>${unit}</option>`
      ).join("")}
    </select>`;

  const parameterSpecs = [
    { name: "width", label: "线宽 W" },
    { name: "gap", label: "两线边缘间距 G" },
    { name: "height", label: "介质厚度 H" },
    { name: "upper-height", label: "至上方参考平面的距离 H1" },
    { name: "lower-height", label: "至下方参考平面的距离 H2" },
    { name: "thickness", label: "铜厚 T", minimum: 0 },
    { name: "mask-thickness", label: "阻焊厚度 S", minimum: 0 },
    { name: "er", label: "基材相对介电常数 εr", minimum: 1, dimensionless: true },
    { name: "mask-er", label: "阻焊相对介电常数 εsm", minimum: 1, dimensionless: true }
  ];

  calculator.innerHTML = `
    <div class="impedance-layout">
      <div class="impedance-inputs">
        <fieldset class="impedance-structure">
          <legend>传输线结构</legend>
          <div class="impedance-modes">
            <label><input type="radio" name="impedance-structure" value="microstrip" checked><span>微带线</span></label>
            <label><input type="radio" name="impedance-structure" value="stripline"><span>非对称带状线</span></label>
          </div>
        </fieldset>
        <fieldset class="impedance-structure">
          <legend>阻抗类型</legend>
          <div class="impedance-modes">
            <label><input type="radio" name="impedance-mode" value="single" checked><span>单端</span></label>
            <label><input type="radio" name="impedance-mode" value="differential"><span>差分</span></label>
          </div>
        </fieldset>
        <label class="impedance-toggle">
          <input id="impedance-reverse-enabled" type="checkbox" aria-controls="impedance-reverse-settings">反推参数
        </label>
        <div id="impedance-reverse-settings" class="impedance-settings" hidden>
          <div class="impedance-field">
            <label for="impedance-target">目标阻抗（Ω）</label>
            <input id="impedance-target" type="number" min="0" step="any" value="50" aria-describedby="impedance-error">
          </div>
          <div class="impedance-field">
            <label for="impedance-unknown">待求参数</label>
            <select id="impedance-unknown">
              ${parameterSpecs.map(({ name, label }) => `<option value="${name}">${label}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="impedance-field">
          <label for="impedance-er">基材相对介电常数 ε<sub>r</sub></label>
          <input id="impedance-er" type="number" min="1" step="any" value="4.2" aria-describedby="impedance-error">
        </div>
        <div class="impedance-field">
          <label for="impedance-width">线宽 W</label>
          <div class="impedance-dimension-input">
            <input id="impedance-width" type="number" min="0" step="any" value="200" aria-describedby="impedance-error">
            ${unitSelect("impedance-width-unit", "线宽单位")}
          </div>
        </div>
        <div class="impedance-field" data-differential hidden>
          <label for="impedance-gap">两线边缘间距 G</label>
          <div class="impedance-dimension-input">
            <input id="impedance-gap" type="number" min="0" step="any" value="200" aria-describedby="impedance-error">
            ${unitSelect("impedance-gap-unit", "两线边缘间距单位")}
          </div>
        </div>
        <div class="impedance-field" data-microstrip>
          <label for="impedance-height">介质厚度 H</label>
          <div class="impedance-dimension-input">
            <input id="impedance-height" type="number" min="0" step="any" value="100" aria-describedby="impedance-error">
            ${unitSelect("impedance-height-unit", "介质厚度单位")}
          </div>
        </div>
        <div class="impedance-field" data-microstrip>
          <label for="impedance-thickness">铜厚 T</label>
          <div class="impedance-dimension-input">
            <input id="impedance-thickness" type="number" min="0" step="any" value="35" aria-describedby="impedance-error">
            ${unitSelect("impedance-thickness-unit", "铜厚单位")}
          </div>
        </div>
        <label class="impedance-toggle" data-microstrip>
          <input id="impedance-mask-enabled" type="checkbox" aria-controls="impedance-mask-settings">覆盖阻焊层
        </label>
        <div id="impedance-mask-settings" class="impedance-settings" hidden>
          <div class="impedance-field">
            <label for="impedance-mask-er">阻焊相对介电常数 ε<sub>sm</sub></label>
            <input id="impedance-mask-er" type="number" min="1" step="any" value="3.3" aria-describedby="impedance-error">
          </div>
          <div class="impedance-field">
            <label for="impedance-mask-thickness">铜面上方阻焊厚度 S</label>
            <div class="impedance-dimension-input">
              <input id="impedance-mask-thickness" type="number" min="0" step="any" value="20" aria-describedby="impedance-error">
              ${unitSelect("impedance-mask-thickness-unit", "阻焊厚度单位")}
            </div>
          </div>
        </div>
        <div class="impedance-field" data-stripline hidden>
          <label for="impedance-upper-height">至上方参考平面的距离 H1</label>
          <div class="impedance-dimension-input">
            <input id="impedance-upper-height" type="number" min="0" step="any" value="150" aria-describedby="impedance-error">
            ${unitSelect("impedance-upper-height-unit", "上方参考平面距离单位")}
          </div>
        </div>
        <div class="impedance-field" data-stripline hidden>
          <label for="impedance-lower-height">至下方参考平面的距离 H2</label>
          <div class="impedance-dimension-input">
            <input id="impedance-lower-height" type="number" min="0" step="any" value="250" aria-describedby="impedance-error">
            ${unitSelect("impedance-lower-height-unit", "下方参考平面距离单位")}
          </div>
        </div>
        <button id="impedance-solve" class="impedance-solve" type="button" hidden>计算并填入</button>
      </div>
      <div class="impedance-preview">
        <div class="impedance-reading">
          <div id="impedance-inverse-reading" class="impedance-inverse-reading" hidden>
            <label id="impedance-inverse-label" for="impedance-inverse-result">反推结果</label>
            <output id="impedance-inverse-result" aria-labelledby="impedance-inverse-label" for="impedance-target impedance-unknown">—</output>
          </div>
          <label id="impedance-result-label" for="impedance-result"><span id="impedance-single-label">单端特性阻抗 Z<sub>0</sub>（估算）</span><span data-differential hidden>差分阻抗 Z<sub>diff</sub>（估算）</span></label>
          <output id="impedance-result" aria-labelledby="impedance-result-label" for="impedance-er impedance-width impedance-width-unit impedance-gap impedance-gap-unit impedance-height impedance-height-unit impedance-thickness impedance-thickness-unit impedance-mask-enabled impedance-mask-er impedance-mask-thickness impedance-mask-thickness-unit impedance-upper-height impedance-upper-height-unit impedance-lower-height impedance-lower-height-unit">—</output>
        </div>
        <p id="impedance-error" class="impedance-error" role="status"></p>
        <div id="impedance-microstrip-diagram" class="impedance-section impedance-microstrip" data-microstrip role="img" aria-label="裸微带线截面。线宽为 W，铜厚为 T，走线下表面至参考平面的介质厚度为 H。">
          <span class="impedance-air">空气</span>
          <span class="impedance-substrate">PCB 介质</span>
          <span class="impedance-mask-surface" data-mask-coverage hidden></span>
          <span class="impedance-mask-cover" data-mask-coverage hidden></span>
          <span class="impedance-mask-cover impedance-second-trace" data-mask-pair hidden></span>
          <span class="impedance-trace"></span>
          <span class="impedance-trace impedance-second-trace" data-differential hidden></span>
          <span class="impedance-ground"></span>
          <span class="impedance-marker impedance-w"><b>W</b></span>
          <span class="impedance-marker impedance-gap" data-differential hidden><b>G</b></span>
          <span class="impedance-marker impedance-h"><b>H</b></span>
          <span class="impedance-marker impedance-t"><b>T</b></span>
          <span class="impedance-marker impedance-s" data-mask-coverage hidden><b>S</b></span>
        </div>
        <div id="impedance-stripline-diagram" class="impedance-section impedance-stripline" data-stripline hidden role="img" aria-label="非对称带状线截面。线宽为 W，走线到上方参考平面的距离为 H1，到下方参考平面的距离为 H2。">
          <span class="impedance-substrate">PCB 介质</span>
          <span class="impedance-trace"></span>
          <span class="impedance-trace impedance-second-trace" data-differential hidden></span>
          <span class="impedance-ground impedance-ground-top"></span>
          <span class="impedance-ground"></span>
          <span class="impedance-marker impedance-w"><b>W</b></span>
          <span class="impedance-marker impedance-gap" data-differential hidden><b>G</b></span>
          <span class="impedance-marker impedance-plane-gap impedance-h1"><b>H1</b></span>
          <span class="impedance-marker impedance-plane-gap impedance-h2"><b>H2</b></span>
        </div>
        <div class="impedance-legend" aria-hidden="true"><span><i class="impedance-trace-key"></i>信号走线</span><span><i class="impedance-ground-key"></i>参考平面</span><span data-mask-coverage hidden><i class="impedance-mask-key"></i>阻焊层</span></div>
        <p class="impedance-note" data-microstrip>微带线采用 Hammerstad–Jensen 准静态模型，包含铜厚修正。<span data-mask-coverage hidden>阻焊按平面覆盖层的准静态谱域近似估算。</span></p>
        <p class="impedance-note" data-stripline hidden>带状线按均匀介质、零铜厚估算。以居中结构的保角映射结果为基准，按 H1、H2 进行准静态电容修正。</p>
        <p class="impedance-note" data-differential hidden>同层等宽差分对，Z<sub>diff</sub> = 2Z<sub>odd</sub>。耦合按零厚度条带的均匀电荷近似估算，间距很小时误差会增大。微带线的铜厚修正计入单端基准。</p>
      </div>
    </div>`;

  const getField = (name) => calculator.querySelector(`#impedance-${name}`);
  const maskEnabled = getField("mask-enabled");
  const microstripDiagram = getField("microstrip-diagram");
  const striplineDiagram = getField("stripline-diagram");
  const result = getField("result");
  const singleLabel = getField("single-label");
  const error = getField("error");
  const reverseEnabled = getField("reverse-enabled");
  const reverseSettings = getField("reverse-settings");
  const targetInput = getField("target");
  const unknownSelect = getField("unknown");
  const solveButton = getField("solve");
  const inverseReading = getField("inverse-reading");
  const inverseResult = getField("inverse-result");
  const microstripElements = calculator.querySelectorAll("[data-microstrip]");
  const striplineElements = calculator.querySelectorAll("[data-stripline]");
  const differentialElements = calculator.querySelectorAll("[data-differential]");
  const maskCoverageElements = calculator.querySelectorAll("[data-mask-coverage]");
  const pairedMask = calculator.querySelector("[data-mask-pair]");
  const maskSettings = getField("mask-settings");
  const bareDiagramLabel = microstripDiagram.getAttribute("aria-label");
  const striplineDiagramLabel = striplineDiagram.getAttribute("aria-label");
  const differentialDiagramLabel = "两根同层等宽走线，铜边之间的间距为 G。";
  let unknownField = null;
  let wasDifferential = false;

  function microstripImpedance(relativePermittivity, widthToHeight, thicknessToHeight, maskToWidth, maskEr) {
    let effectiveWidth = widthToHeight;
    if (thicknessToHeight > 0) {
      const edgeFactor = Math.tanh(Math.sqrt(6.517 * widthToHeight)) ** 2;
      const airCorrection = (thicknessToHeight / Math.PI) * Math.log1p(4 * Math.E * edgeFactor / thicknessToHeight);
      const dielectricCorrection = (1 + 1 / Math.cosh(Math.sqrt(relativePermittivity - 1))) / 2;
      effectiveWidth += airCorrection * dielectricCorrection;
    }
    const barePermittivity = bareMicrostripPermittivity(effectiveWidth, relativePermittivity);
    const effectivePermittivity = coatedMicrostripPermittivity(
      barePermittivity, widthToHeight, maskToWidth, relativePermittivity, maskEr
    );
    const shape = 6 + (2 * Math.PI - 6) * Math.exp(-((30.666 / effectiveWidth) ** 0.7528));
    const airImpedance = vacuumImpedance / (2 * Math.PI)
      * Math.log(shape / effectiveWidth + Math.hypot(1, 2 / effectiveWidth));
    return airImpedance / Math.sqrt(effectivePermittivity);
  }

  function arithmeticGeometricMean(a, b) {
    while (Math.abs(a - b) > a * 1e-14) {
      const mean = (a + b) / 2;
      b = Math.sqrt(a) * Math.sqrt(b);
      a = mean;
    }
    return a;
  }

  function striplinePotential(sample, upperToWidth, lowerToWidth) {
    const near = Math.tanh(2 * sample * Math.min(upperToWidth, lowerToWidth));
    const far = Math.tanh(2 * sample * Math.max(upperToWidth, lowerToWidth));
    return far > 0 ? near / (1 + near / far) : 0;
  }

  function striplineImpedance(relativePermittivity, widthToSpacing, upperToWidth, lowerToWidth) {
    const x = (Math.PI / 2) * widthToSpacing;
    // For very wide traces, use the limiting elliptic integral ratio.
    const complementaryIntegralRatio = x > 25
      ? (Math.PI / 2) / (x + Math.LN2)
      : arithmeticGeometricMean(1, 1 / Math.cosh(x)) / arithmeticGeometricMean(1, Math.tanh(x));
    const centeredImpedance = vacuumImpedance / (4 * Math.sqrt(relativePermittivity)) * complementaryIntegralRatio;
    if (upperToWidth === lowerToWidth) return centeredImpedance;

    let offsetPotential = 0;
    let centeredPotential = 0;
    // The two grounded dielectric gaps add their spectral admittances. A uniform
    // strip charge gives the off-center to centered inverse-capacitance ratio.
    function integrate(kWidthOverTwo, logWeight) {
      const sinc = Math.sin(kWidthOverTwo) / kWidthOverTwo;
      const weight = logWeight * sinc * sinc;
      offsetPotential += weight * striplinePotential(kWidthOverTwo, upperToWidth, lowerToWidth);
      centeredPotential += weight * Math.tanh(kWidthOverTwo / widthToSpacing) / 2;
    }

    const start = Math.max(-700, Math.log(Math.min(widthToSpacing, 1)) - 13);
    const steps = Math.ceil(-start / 0.05);
    const step = -start / steps;
    for (let i = 0; i < steps; i++) integrate(Math.exp(start + (i + 0.5) * step), step);
    for (let i = 0; i < 1990; i++) {
      const sample = 1 + (i + 0.5) * 0.1;
      integrate(sample, 0.1 / sample);
    }
    return centeredImpedance * (offsetPotential / centeredPotential);
  }

  function oddModePotentialRatio(widthRatio, gapToWidth, potential) {
    // The odd-mode charge spectrum adds 1 - cos(k(W + G)) to the self term.
    // Average the cosine across each bin to resolve its cancellation at large G/W.
    const phaseScale = 1 + gapToWidth;
    let single = 0;
    let odd = 0;
    function integrate(sample, mid, halfWidth, logWeight) {
      const sinc = Math.sin(sample) / sample;
      const weight = logWeight * sinc * sinc * potential(sample);
      const phaseHalfSpan = halfWidth * phaseScale * 2;
      const cosineAverage = phaseHalfSpan > 1e8 ? 0
        : Math.cos(mid * phaseScale * 2) * (phaseHalfSpan === 0 ? 1 : Math.sin(phaseHalfSpan) / phaseHalfSpan);
      single += weight;
      odd += weight * (1 - cosineAverage);
    }

    const start = Math.max(-700, Math.log(Math.min(widthRatio, 1)) - 13);
    const logSteps = Math.ceil(-start / 0.02);
    const logStep = -start / logSteps;
    for (let i = 0; i < logSteps; i++) {
      const sample = Math.exp(start + (i + 0.5) * logStep);
      integrate(sample, sample * Math.cosh(logStep / 2), sample * Math.sinh(logStep / 2), logStep);
    }
    const linearStep = 0.025;
    const linearSteps = (300 - 1) / linearStep;
    for (let i = 0; i < linearSteps; i++) {
      const sample = 1 + (i + 0.5) * linearStep;
      integrate(sample, sample, linearStep / 2, linearStep / sample);
    }
    return Math.min(1, odd / single);
  }

  function microstripOddFactor(widthToHeight, gapToWidth, er, maskToWidth, maskEr) {
    const scale = Math.max(er, maskEr);
    const dielectricRatio = oddModePotentialRatio(widthToHeight, gapToWidth, (sample) => {
      const lower = Math.tanh(2 * sample / widthToHeight);
      const mask = Math.tanh(2 * sample * maskToWidth);
      const upper = (1 + maskEr * mask) / (1 + mask / maskEr);
      return lower / (er / scale + (upper / scale) * lower);
    });
    const airRatio = oddModePotentialRatio(widthToHeight, gapToWidth, (sample) => {
      const lower = Math.tanh(2 * sample / widthToHeight);
      return lower / (1 + lower);
    });
    // Quasi-TEM: Z is proportional to the geometric mean of the inverse
    // capacitances with the actual dielectrics and with all dielectrics set to air.
    return Math.sqrt(dielectricRatio * airRatio);
  }

  function parameterScale(spec) {
    return spec.dimensionless ? 1 : lengthScales[getField(`${spec.name}-unit`).value];
  }

  function formatParameter(value) {
    return String(Number(value.toPrecision(10)));
  }

  function selectUnknown(activeNames, reverse, isDifferential) {
    for (const option of unknownSelect.options) {
      option.disabled = !activeNames.includes(option.value);
      option.hidden = option.disabled;
    }
    if ((isDifferential && !wasDifferential) || !activeNames.includes(unknownSelect.value)) {
      unknownSelect.value = isDifferential ? "gap" : "width";
    }
    wasDifferential = isDifferential;
    const spec = reverse ? parameterSpecs.find(({ name }) => name === unknownSelect.value) : null;
    if (unknownField?.spec === spec) return;

    if (unknownField) {
      const { spec, input, previousText, previousScale, reference } = unknownField;
      const scale = parameterScale(spec);
      input.value = previousScale === scale || !Number.isFinite(reference)
        ? previousText : formatParameter(reference / scale);
      input.readOnly = false;
      input.removeAttribute("placeholder");
    }
    unknownField = null;
    if (spec) {
      const input = getField(spec.name);
      const scale = parameterScale(spec);
      unknownField = { spec, input, previousText: input.value, previousScale: scale, reference: input.valueAsNumber * scale };
      input.readOnly = true;
      input.placeholder = "待反推";
    }
  }

  function calculateImpedance(parameters, isMicrostrip, isDifferential) {
    const { er, width: widthMm, height: heightMm, "upper-height": upperMm, "lower-height": lowerMm } = parameters;
    const widthRatio = widthMm / (isMicrostrip ? heightMm : upperMm + lowerMm);
    if (!Number.isFinite(widthRatio) || widthRatio <= 0) return NaN;

    const upperToWidth = upperMm / widthMm;
    const lowerToWidth = lowerMm / widthMm;
    const maskToWidth = (parameters["mask-thickness"] ?? 0) / widthMm;
    const maskEr = parameters["mask-er"] ?? 1;
    const single = isMicrostrip
      ? microstripImpedance(er, widthRatio, parameters.thickness / heightMm, maskToWidth, maskEr)
      : striplineImpedance(er, widthRatio, upperToWidth, lowerToWidth);
    if (!isDifferential) return single;

    const gapToWidth = parameters.gap / widthMm;
    const oddFactor = isMicrostrip
      ? microstripOddFactor(widthRatio, gapToWidth, er, maskToWidth, maskEr)
      : oddModePotentialRatio(widthRatio, gapToWidth, (sample) => striplinePotential(sample, upperToWidth, lowerToWidth));
    return single * 2 * oddFactor;
  }

  function solveParameter(evaluate, target, spec, reference) {
    // Search both sides of the previous value before refining a bracket. The same
    // forward model is used for sampling, refinement and checking the filled value.
    const positiveMin = spec.dimensionless ? 1 : 0.000001;
    const min = spec.minimum ?? positiveMin;
    const max = Math.max(1000, Number.isFinite(reference) ? Math.min(reference * 10, 1e9) : 0);
    const seed = Number.isFinite(reference) && reference >= min && reference <= max
      ? reference : (spec.dimensionless ? 4.2 : 0.1);
    const tolerance = target * 1e-8;
    const sample = (value) => ({ value, delta: evaluate(value) - target });
    const matches = ({ delta }) => Math.abs(delta) <= tolerance;

    function bracketRoot(left, right) {
      if (matches(right)) return right;
      if (!Number.isFinite(left.delta) || !Number.isFinite(right.delta) || (left.delta < 0) === (right.delta < 0)) return null;
      for (let i = 0; i < 56; i++) {
        const mid = sample((left.value + right.value) / 2);
        if (matches(mid)) return mid;
        if (!Number.isFinite(mid.delta) || mid.value === left.value || mid.value === right.value) return null;
        if ((mid.delta < 0) === (left.delta < 0)) left = mid;
        else right = mid;
      }
      return null;
    }

    let lower = sample(seed);
    if (matches(lower)) return seed;
    let upper = lower;
    while (lower.value > min || upper.value < max) {
      const candidates = [];
      if (lower.value > min) {
        const next = sample(lower.value <= positiveMin ? min : Math.max(positiveMin, lower.value / 1.5));
        const root = bracketRoot(lower, next);
        if (root) candidates.push(root.value);
        lower = next;
      }
      if (upper.value < max) {
        const next = sample(Math.min(max, Math.max(positiveMin, upper.value * 1.5)));
        const root = bracketRoot(upper, next);
        if (root) candidates.push(root.value);
        upper = next;
      }
      if (candidates.length) {
        const distance = (value) => Math.abs(Math.log((value + positiveMin) / (seed + positiveMin)));
        return candidates.reduce((closest, value) => distance(value) < distance(closest) ? value : closest);
      }
    }
    return null;
  }

  function updateDiagram(parameters, isMicrostrip, isDifferential, useMask) {
    const maskMm = parameters["mask-thickness"];
    const showMask = useMask && Number.isFinite(maskMm) && maskMm > 0;
    maskSettings.hidden = !useMask;
    for (const element of maskCoverageElements) element.hidden = !showMask;
    pairedMask.hidden = !showMask || !isDifferential;
    const microstripLabel = showMask
      ? "带阻焊的微带线截面。线宽为 W，铜厚为 T，走线下表面至参考平面的介质厚度为 H，铜面上方的阻焊厚度为 S。"
      : bareDiagramLabel;
    const pairLabel = isDifferential ? differentialDiagramLabel : "";
    microstripDiagram.setAttribute("aria-label", microstripLabel + pairLabel);
    striplineDiagram.setAttribute("aria-label", striplineDiagramLabel + pairLabel);
    if (!isMicrostrip) {
      const upperMm = parameters["upper-height"];
      const lowerMm = parameters["lower-height"];
      const spacing = upperMm + lowerMm;
      const position = upperMm > 0 && lowerMm > 0 && Number.isFinite(spacing) ? upperMm / spacing : 0.5;
      striplineDiagram.style.setProperty("--trace-position-input", `${position * 100}%`);
    }
  }

  function update(solve = false) {
    const isMicrostrip = calculator.querySelector("input[name='impedance-structure']:checked").value === "microstrip";
    const isDifferential = calculator.querySelector("input[name='impedance-mode']:checked").value === "differential";
    const useMask = isMicrostrip && maskEnabled.checked;
    const reverse = reverseEnabled.checked;
    for (const element of microstripElements) element.hidden = !isMicrostrip;
    for (const element of striplineElements) element.hidden = isMicrostrip;
    for (const element of differentialElements) element.hidden = !isDifferential;
    singleLabel.hidden = isDifferential;
    calculator.classList.toggle("impedance-differential", isDifferential);
    reverseSettings.hidden = !reverse;
    solveButton.hidden = !reverse;
    inverseReading.hidden = !reverse;
    inverseResult.textContent = "—";

    const activeNames = ["er", "width"];
    if (isDifferential) activeNames.push("gap");
    if (isMicrostrip) activeNames.push("height", "thickness");
    else activeNames.push("upper-height", "lower-height");
    if (useMask) activeNames.push("mask-er", "mask-thickness");
    selectUnknown(activeNames, reverse, isDifferential);
    if (unknownField) unknownField.input.value = "";

    let message = "";
    const parameters = {};
    for (const spec of parameterSpecs) {
      const input = getField(spec.name);
      const known = activeNames.includes(spec.name) && unknownField?.spec !== spec;
      const value = known ? input.valueAsNumber * parameterScale(spec) : NaN;
      const valid = !known || (Number.isFinite(value) && (spec.minimum === undefined ? value > 0 : value >= spec.minimum));
      input.setAttribute("aria-invalid", String(!valid));
      if (known) parameters[spec.name] = value;
      if (!valid && !message) message = `${spec.label}必须${spec.minimum === undefined ? "大于 0" : `大于或等于 ${spec.minimum}`}。`;
    }

    const target = targetInput.valueAsNumber;
    const validTarget = Number.isFinite(target) && target > 0;
    targetInput.setAttribute("aria-invalid", String(reverse && !validTarget));
    let impedance;
    if (!reverse && !message) impedance = calculateImpedance(parameters, isMicrostrip, isDifferential);
    if (reverse && !validTarget && !message) message = "目标阻抗必须大于 0。";
    if (reverse && solve && !message) {
      const { spec, input, reference } = unknownField;
      const { name, label } = spec;
      const insensitive = (name === "mask-thickness" && parameters["mask-er"] === 1)
        || (name === "mask-er" && parameters["mask-thickness"] === 0);
      const evaluate = (value) => {
        parameters[name] = value;
        return calculateImpedance(parameters, isMicrostrip, isDifferential);
      };
      const solution = insensitive ? null : solveParameter(evaluate, target, spec, reference);
      if (solution !== null) {
        const scale = parameterScale(spec);
        const displayValue = formatParameter(solution / scale);
        const checkedValue = Number(displayValue) * scale;
        impedance = evaluate(checkedValue);
        input.value = displayValue;
        unknownField.previousText = displayValue;
        unknownField.previousScale = scale;
        unknownField.reference = checkedValue;
        const unit = spec.dimensionless ? "" : ` ${getField(`${name}-unit`).value}`;
        inverseResult.textContent = `${label} = ${displayValue}${unit}`;
      } else {
        delete parameters[name];
        message = insensitive ? "当前阻焊条件下，阻抗与待求参数无关。" : "在模型搜索范围内未找到符合目标阻抗的解。";
      }
    }
    updateDiagram(parameters, isMicrostrip, isDifferential, useMask);

    const validResult = Number.isFinite(impedance) && impedance > 0;
    result.textContent = validResult ? `${impedance >= 0.01 && impedance < 1e6 ? impedance.toFixed(2) : impedance.toExponential(2)} Ω` : "—";
    error.textContent = message || (validResult || (reverse && !solve) ? "" : "输入超出可计算范围。");
  }

  calculator.addEventListener("input", () => update());
  solveButton.addEventListener("click", () => update(true));
  update();
})();
