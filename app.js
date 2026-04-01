const inputsDiv = document.getElementById("inputs");

document.getElementById("modelo").addEventListener("change", renderInputs);
document.getElementById("usarCosto").addEventListener("change", toggleCostos);

function toggleCostos() {
  document.getElementById("costos").style.display =
    document.getElementById("usarCosto").checked ? "block" : "none";
}

function renderInputs() {
  const m = document.getElementById("modelo").value;

  if (m === "mm1" || m === "md1") {
    inputsDiv.innerHTML = `
      <input id="lambda" placeholder="λ">
      <input id="mu" placeholder="μ">
    `;
  }

  if (m === "mmk") {
    inputsDiv.innerHTML = `
      <input id="lambda" placeholder="λ">
      <input id="mu" placeholder="μ">
      <input id="k" placeholder="k">
    `;
  }

  if (m === "mg1") {
    inputsDiv.innerHTML = `
      <input id="lambda" placeholder="λ">
      <input id="mu" placeholder="μ">
      <input id="sigma" placeholder="σ">
    `;
  }

  if (m === "mm1finita") {
    inputsDiv.innerHTML = `
      <input id="lambda" placeholder="λ">
      <input id="mu" placeholder="μ">
      <input id="N" placeholder="Población N">
    `;
  }

  if (m === "mmkfinita") {
    inputsDiv.innerHTML = `
      <input id="lambda" placeholder="λ">
      <input id="mu" placeholder="μ">
      <input id="k" placeholder="k">
      <input id="N" placeholder="Población N">
    `;
  }

  if (m === "little") {
    inputsDiv.innerHTML = `
      <input id="lambda" placeholder="λ">
      <input id="W" placeholder="W">
    `;
  }
}

renderInputs();


function f(num) {
  if (!isFinite(num)) return "Error";
  const str = num.toString();
  if (str.includes(".") && str.split(".")[1].length > 4) {
    return Number(num).toFixed(4);
  }
  return num;
}

function factorial(n) {
  let f = 1;
  for (let i = 1; i <= n; i++) f *= i;
  return f;
}

function calcular() {
  const modelo = document.getElementById("modelo").value;
  let r = "";

  try {

    //M/M/1
    if (modelo === "mm1") {
      const lambda = +document.getElementById("lambda").value;
      const mu = +document.getElementById("mu").value;

      if (lambda >= mu) throw "Sistema inestable";

      const rho = lambda / mu;
      const Lq = (lambda ** 2) / (mu * (mu - lambda));
      const L = Lq + rho;
      const Wq = Lq / lambda;
      const W = Wq + 1 / mu;

      r += `ρ=${f(rho)}\nLq=${f(Lq)}\nL=${f(L)}\nWq=${f(Wq)}\nW=${f(W)}`;
      r += costo(L, 1);
    }

    //M/M/k
    if (modelo === "mmk") {
      const lambda = +document.getElementById("lambda").value;
      const mu = +document.getElementById("mu").value;
      const k = +document.getElementById("k").value;

      if (lambda >= k * mu) throw "Sistema inestable";

      let sum = 0;
      for (let n = 0; n < k; n++) {
        sum += Math.pow(lambda / mu, n) / factorial(n);
      }

      const term = Math.pow(lambda / mu, k) / factorial(k) * (k * mu) / (k * mu - lambda);
      const P0 = 1 / (sum + term);

      const Lq = (Math.pow(lambda / mu, k) * lambda * mu) /
        (factorial(k - 1) * Math.pow(k * mu - lambda, 2)) * P0;

      const L = Lq + lambda / mu;
      const Wq = Lq / lambda;
      const W = Wq + 1 / mu;

      r += `P0=${f(P0)}\nLq=${f(Lq)}\nL=${f(L)}\nWq=${f(Wq)}\nW=${f(W)}`;
      r += costo(L, k);
    }

    //M/G/1 
    if (modelo === "mg1") {
      const lambda = +document.getElementById("lambda").value;
      const mu = +document.getElementById("mu").value;
      const sigma = +document.getElementById("sigma").value;

      const rho = lambda / mu;
      if (rho >= 1) throw "Sistema inestable";

      const Lq = (lambda * lambda * sigma * sigma + (lambda / mu)*(lambda / mu)) / (2 * (1 - (lambda / mu)));
      const L = Lq + rho;
      const Wq = Lq / lambda;
      const W = Wq + 1 / mu;

      r += `ρ=${f(rho)}\nLq=${f(Lq)}\nL=${f(L)}\nWq=${f(Wq)}\nW=${f(W)}`;
      r += costo(L, 1);
    }

    //M/D/1
    if (modelo === "md1") {
      const lambda = +document.getElementById("lambda").value;
      const mu = +document.getElementById("mu").value;

      const rho = lambda / mu;
      if (rho >= 1) throw "Sistema inestable";

      const Lq = (rho * rho) / (2 * (1 - rho));
      const L = Lq + rho;
      const Wq = Lq / lambda;
      const W = Wq + 1 / mu;

      r += `ρ=${f(rho)}\nLq=${f(Lq)}\nL=${f(L)}\nWq=${f(Wq)}\nW=${f(W)}`;
      r += costo(L, 1);
    }

    //M/M/1 FINITA
    if (modelo === "mm1finita") {
      const lambda = +document.getElementById("lambda").value;
      const mu = +document.getElementById("mu").value;
      const N = +document.getElementById("N").value;

      let sum = 0;
      for (let n = 0; n <= N; n++) {
        sum += factorial(N) / factorial(N - n) * Math.pow(lambda / mu, n);
      }

      const P0 = 1 / sum;

      let L = 0;
      for (let n = 0; n <= N; n++) {
        const Pn = factorial(N) / factorial(N - n) * Math.pow(lambda / mu, n) * P0;
        L += n * Pn;
      }

      const lambdaE = lambda * (N - L);
      const W = L / lambdaE;
      const Wq = W - 1 / mu;
      const Lq = lambdaE * Wq;

      r += `P0=${f(P0)}\nL=${f(L)}\nLq=${f(Lq)}\nW=${f(W)}\nWq=${f(Wq)}`;
      r += costo(L, 1);
    }

    //M/M/k FINITA
    if (modelo === "mmkfinita") {
      const lambda = +document.getElementById("lambda").value;
      const mu = +document.getElementById("mu").value;
      const k = +document.getElementById("k").value;
      const N = +document.getElementById("N").value;

      let sum = 0;

      for (let n = 0; n <= N; n++) {
        let coef;
        if (n < k) {
          coef = factorial(N) / (factorial(n) * factorial(N - n));
        } else {
          coef = factorial(N) / (factorial(N - n) * factorial(k) * Math.pow(k, n - k));
        }
        sum += coef * Math.pow(lambda / mu, n);
      }

      const P0 = 1 / sum;

      let L = 0;
      let lambdaE = 0;

      for (let n = 0; n <= N; n++) {
        let coef;
        if (n < k) {
          coef = factorial(N) / (factorial(n) * factorial(N - n));
        } else {
          coef = factorial(N) / (factorial(N - n) * factorial(k) * Math.pow(k, n - k));
        }

        const Pn = coef * Math.pow(lambda / mu, n) * P0;

        L += n * Pn;
        lambdaE += (N - n) * lambda * Pn;
      }

      const W = L / lambdaE;
      const Wq = W - 1 / mu;
      const Lq = lambdaE * Wq;
      const rho = lambdaE / (k * mu);

      r += `P0=${f(P0)}\nL=${f(L)}\nLq=${f(Lq)}\nW=${f(W)}\nWq=${f(Wq)}\nρ=${f(rho)}`;
      r += costo(L, k);
    }

    //FLUJO DE LITTLE
    if (modelo === "little") {
      const lambda = +document.getElementById("lambda").value;
      const W = +document.getElementById("W").value;

      const L = lambda * W;

      r += `L=${f(L)}`;
    }

  } catch (e) {
    r = "Error: " + e;
  }

  document.getElementById("resultado").textContent = r;
}

function costo(L, k) {
  if (!document.getElementById("usarCosto").checked) return "";

  const cw = +document.getElementById("cw").value;
  const cs = +document.getElementById("cs").value;

  return `\nCosto total = ${f(L * cw + k * cs)}`;
}