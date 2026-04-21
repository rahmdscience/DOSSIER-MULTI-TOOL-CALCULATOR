document.addEventListener("DOMContentLoaded", () => {
  // Logika Modal Pop-up
  const watermark = document.getElementById("watermark");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const socialModal = document.getElementById("social-modal");

  watermark.addEventListener("click", () => {
    socialModal.classList.remove("hidden");
    socialModal.classList.add("active");
  });

  const closeModal = () => {
    socialModal.classList.add("hidden");
    socialModal.classList.remove("active");
  };

  closeModalBtn.addEventListener("click", closeModal);
  socialModal.addEventListener("click", (e) => {
    if (e.target === socialModal) closeModal();
  });

  // Logika Tab Navigasi Kalkulator
  const tabs = document.querySelectorAll(".tab-button");
  const contents = {
    standard: document.getElementById("calculator-standard"),
    bmi: document.getElementById("calculator-bmi"),
    discount: document.getElementById("calculator-discount"),
    temp: document.getElementById("calculator-temp"),
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      Object.values(contents).forEach((content) =>
        content.classList.add("hidden"),
      );
      if (tab.id === "tab-standard")
        contents.standard.classList.remove("hidden");
      if (tab.id === "tab-bmi") contents.bmi.classList.remove("hidden");
      if (tab.id === "tab-discount")
        contents.discount.classList.remove("hidden");
      if (tab.id === "tab-temp") contents.temp.classList.remove("hidden");
    });
  });

  // --- Logika Kalkulator Standar ---
  const display = document.getElementById("display");
  const standardCalculator = document.getElementById("calculator-standard");

  function formatCalculatorDisplay() {
    if (display.value === "" || display.value === "Error") return;
    const parts = display.value.split(/([+\-*/])/);
    let lastPart = parts[parts.length - 1];

    if (lastPart) {
      const decimalParts = lastPart.split(",");
      const integerPart = decimalParts[0];
      const rawInteger = integerPart.replace(/\./g, "");

      if (rawInteger === "") {
        parts[parts.length - 1] =
          decimalParts.length > 1 ? "," + decimalParts[1] : "";
        display.value = parts.join("");
        return;
      }

      const formattedInteger = new Intl.NumberFormat("id-ID").format(
        rawInteger,
      );
      decimalParts[0] = formattedInteger;
      parts[parts.length - 1] = decimalParts.join(",");
      display.value = parts.join("");
    }
  }

  function getCalculableString(str) {
    return str.replace(/\./g, "").replace(/,/g, ".");
  }

  standardCalculator.addEventListener("click", (e) => {
    if (!e.target.matches("button")) return;

    const key = e.target;
    const action = key.textContent.replace(/[\[\]\s]/g, "");
    const displayedNum = display.value;

    if (display.value === "Error") display.value = "";

    if (!isNaN(action) || action === "00") {
      if (action === "00" && displayedNum === "0") return;
      if (displayedNum === "0") {
        display.value = action;
      } else {
        display.value += action;
      }
      formatCalculatorDisplay();
    } else if (action === ".") {
      const parts = displayedNum.split(/([+\-*/])/);
      const lastPart = parts[parts.length - 1];
      if (lastPart === "") {
        display.value += "0,";
      } else if (!lastPart.includes(",")) {
        display.value += ",";
      }
    } else if (["+", "-", "*", "/"].includes(action)) {
      if (displayedNum.length > 0 && !/[+\-*/]$/.test(displayedNum)) {
        display.value += action;
      }
    } else if (action === "←") {
      display.value = displayedNum.slice(0, -1);
      if (displayedNum.slice(-1) !== ",") {
        formatCalculatorDisplay();
      }
    } else if (action === "C") {
      display.value = "";
    } else if (action === "√") {
      try {
        const calculableValue = getCalculableString(displayedNum);
        const value = new Function("return " + calculableValue)();
        if (value < 0) {
          display.value = "Error";
        } else {
          const result = Math.sqrt(value);
          display.value = new Intl.NumberFormat("id-ID", {
            maximumFractionDigits: 10,
          }).format(result);
        }
      } catch (error) {
        display.value = "Error";
      }
    } else if (action === "=") {
      if (displayedNum === "" || /[+\-*/]$/.test(displayedNum)) return;
      try {
        const expression = getCalculableString(displayedNum);
        let result = new Function("return " + expression)();
        display.value = new Intl.NumberFormat("id-ID", {
          maximumFractionDigits: 10,
        }).format(result);
      } catch (error) {
        display.value = "Error";
      }
    }
  });

  // --- Keyboard Input Kalkulator ---
  document.addEventListener("keydown", (e) => {
    if (contents.standard.classList.contains("hidden")) return;

    const key = e.key;
    let targetButton;

    const keyMap = {
      0: "0",
      1: "1",
      2: "2",
      3: "3",
      4: "4",
      5: "5",
      6: "6",
      7: "7",
      8: "8",
      9: "9",
      "+": "+",
      "-": "-",
      "*": "*",
      "/": "/",
      ".": ".",
      ",": ".",
      Enter: "=",
      "=": "=",
      Backspace: "←",
      Delete: "C",
      Escape: "C",
    };

    const targetAction = keyMap[key];

    if (targetAction) {
      e.preventDefault();

      const buttons = standardCalculator.querySelectorAll("button");
      buttons.forEach((button) => {
        const btnAction = button.textContent.replace(/[\[\]\s]/g, "");
        if (btnAction === targetAction) {
          targetButton = button;
        }
      });

      if (key === "Enter" || key === "=") {
        targetButton = standardCalculator.querySelector(".equals");
      }

      if (targetButton) {
        targetButton.click();
        targetButton.classList.add("active-key");
        setTimeout(() => targetButton.classList.remove("active-key"), 100);
      }
    }
  });

  // --- Logika Kalkulator BMI ---
  const calculateBmiBtn = document.getElementById("calculate-bmi");
  calculateBmiBtn.addEventListener("click", () => {
    const weight = parseFloat(document.getElementById("weight").value);
    const height = parseFloat(document.getElementById("height").value);
    const resultDiv = document.getElementById("bmi-result");

    if (isNaN(weight) || isNaN(height) || weight <= 0 || height <= 0) {
      resultDiv.innerHTML = `<p class="ui-text font-bold text-stamp text-sm">> [ERROR] INPUT INVALID <</p>`;
      return;
    }

    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    const bmiRounded = bmi.toFixed(2);

    let category = "",
      colorClass = "";
    if (bmi < 18.5) {
      category = "KURANG BERAT";
      colorClass = "text-stamp";
    } else if (bmi >= 18.5 && bmi <= 24.9) {
      category = "IDEAL / NORMAL";
      colorClass = "text-moss";
    } else if (bmi >= 25 && bmi <= 29.9) {
      category = "LEBIH BERAT";
      colorClass = "text-ink";
    } else {
      category = "OBESITAS KLINIS";
      colorClass = "text-stamp";
    }

    resultDiv.innerHTML = `
      <p class="font-serif text-2xl font-bold text-ink border-b-2 border-ink pb-1 mb-2">${bmiRounded}</p>
      <p class="ui-text text-base font-bold ${colorClass}">[ ${category} ]</p>`;
  });

  // --- Logika Kalkulator Diskon ---
  const priceInput = document.getElementById("price");
  priceInput.addEventListener("input", (e) => {
    let value = e.target.value;
    if (!value) return;
    let numberValue = parseInt(value.replace(/\D/g, ""), 10);
    if (isNaN(numberValue)) {
      e.target.value = "";
      return;
    }
    e.target.value = new Intl.NumberFormat("id-ID").format(numberValue);
  });

  const calculateDiscountBtn = document.getElementById("calculate-discount");
  calculateDiscountBtn.addEventListener("click", () => {
    const priceStr = document.getElementById("price").value;
    const price = parseFloat(priceStr.replace(/\./g, ""));
    const discount = parseFloat(document.getElementById("discount").value);
    const resultDiv = document.getElementById("discount-result");

    if (
      isNaN(price) ||
      isNaN(discount) ||
      price < 0 ||
      discount < 0 ||
      discount > 100
    ) {
      resultDiv.innerHTML = `<p class="ui-text font-bold text-stamp text-sm">> [ERROR] INPUT INVALID <</p>`;
      return;
    }

    const savedAmount = price * (discount / 100);
    const finalPrice = price - savedAmount;
    const formatter = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    });

    let feedback = "",
      colorClass = "";
    if (discount < 20) {
      feedback = "HEMAT MINOR";
      colorClass = "text-ink";
    } else if (discount >= 20 && discount < 50) {
      feedback = "POTONGAN MENENGAH";
      colorClass = "text-ink";
    } else {
      feedback = "PENAWARAN MAKSIMAL";
      colorClass = "text-moss";
    }

    resultDiv.innerHTML = `
      <p class="ui-text font-bold text-sm ${colorClass}">> STATUS: ${feedback} <</p>
      <p class="font-serif text-2xl font-bold text-ink my-1 bg-white border-2 border-ink py-1 w-full">${formatter.format(finalPrice)}</p>
      <p class="ui-text text-xs font-bold bg-ink text-paper px-2 py-1 inline-block mt-1">> SELISIH: ${formatter.format(savedAmount)}</p>`;
  });

  // --- Logika Kalkulator Suhu ---
  const calculateTempBtn = document.getElementById("calculate-temp");
  calculateTempBtn.addEventListener("click", () => {
    const tempInput = parseFloat(document.getElementById("temp-input").value);
    const fromUnit = document.getElementById("from-unit").value;
    const toUnit = document.getElementById("to-unit").value;
    const resultDiv = document.getElementById("temp-result");

    if (isNaN(tempInput)) {
      resultDiv.innerHTML = `<p class="ui-text font-bold text-stamp text-sm">> [ERROR] INPUT INVALID <</p>`;
      return;
    }

    let result,
      tempInCelsius = tempInput;
    if (fromUnit === "fahrenheit") tempInCelsius = ((tempInput - 32) * 5) / 9;
    if (fromUnit === "kelvin") tempInCelsius = tempInput - 273.15;

    if (fromUnit === toUnit) result = tempInput;
    else if (fromUnit === "celsius") {
      if (toUnit === "fahrenheit") result = (tempInput * 9) / 5 + 32;
      else if (toUnit === "kelvin") result = tempInput + 273.15;
    } else if (fromUnit === "fahrenheit") {
      if (toUnit === "celsius") result = ((tempInput - 32) * 5) / 9;
      else if (toUnit === "kelvin")
        result = ((tempInput - 32) * 5) / 9 + 273.15;
    } else if (fromUnit === "kelvin") {
      if (toUnit === "celsius") result = tempInput - 273.15;
      else if (toUnit === "fahrenheit")
        result = ((tempInput - 273.15) * 9) / 5 + 32;
    }

    let colorClass = "",
      feedback = "";
    if (tempInCelsius < 15) {
      colorClass = "text-ink";
      feedback = "KONDISI DINGIN";
    } else if (tempInCelsius >= 15 && tempInCelsius < 28) {
      colorClass = "text-moss";
      feedback = "KONDISI NORMAL";
    } else {
      colorClass = "text-stamp";
      feedback = "KONDISI PANAS";
    }

    const fromSymbol =
      fromUnit === "celsius" ? "°C" : fromUnit === "fahrenheit" ? "°F" : "K";
    const toSymbol =
      toUnit === "celsius" ? "°C" : toUnit === "fahrenheit" ? "°F" : "K";

    resultDiv.innerHTML = `
      <p class="ui-text font-bold text-sm ${colorClass}">> ${feedback} <</p>
      <p class="font-serif text-3xl font-bold text-ink my-1">${result.toFixed(2)} ${toSymbol}</p>
      <p class="ui-text text-xs font-bold border-2 border-ink px-2 py-1 bg-white">[ BASIS AWAL: ${tempInput} ${fromSymbol} ]</p>`;
  });
});
