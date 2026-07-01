import { useEffect, useRef, useState } from "react";
import "./App.css";
import type { Currency, Rate } from "./types";
import currency from "currency.js";

function App() {
  // ECB = European Central Bank
  const defaultProvider = "ECB";
  const allCurrencies = useRef<Currency[]>([]);
  const [primaryCurrencies, setPrimaryCurrencies] = useState<Currency[]>([]);
  const [_, setSecondaryCurrencies] = useState<Currency[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>("");
  const [secondaryCurrency, setSecondaryCurrency] = useState<string>("");
  const [primaryCoin, setPrimaryCoin] = useState<string>("");
  const [secondaryCoin, setSecondaryCoin] = useState<string>("");

  // Loads initial data
  useEffect(() => {
    fetch(`https://api.frankfurter.dev/v2/currencies?providers=${defaultProvider}`).then(
      (response) =>
        response.json().then((data) => {
          allCurrencies.current = data;
          setPrimaryCurrencies(allCurrencies.current);
        }),
    );
  }, []);

  async function getCurrencyRates(currency: string, from: "primary" | "secondary") {
    const response = await fetch(
      `https://api.frankfurter.dev/v2/rates/${currency}?providers=${defaultProvider}`,
    );
    const data = await response.json();

    setRates(data);
    if (from === "primary") {
      setSecondaryCurrencies(allCurrencies.current.filter((rate) => rate.iso_code !== currency));
    }
  }

  function convertFromPrimaryCurrency(amount: string) {
    setPrimaryCoin(amount);
  }
  function convertFromSecondaryCurrency(amount: string) {
    setSecondaryCoin(amount);
  }

  function calculateRate(e: React.ChangeEvent<HTMLInputElement>, from: "primary" | "secondary") {
    const value = e.target.value;
    const rate = parseFloat(rates.find((rate) => rate.quote === secondaryCurrency)?.rate);

    if (from === "primary") {
      convertFromPrimaryCurrency(value);
    } else if (from === "secondary") {
      convertFromSecondaryCurrency(value);
    }

    if (!rate || !value) return;

    const amount = currency(parseFloat(value), {
      precision: 2
    });

    let resultAmount: currency;

    if (from === "primary") {
      resultAmount = amount.multiply(rate);
      setSecondaryCoin(resultAmount.toString());
    } else if (from === "secondary") {
      resultAmount = amount.divide(rate);
      setPrimaryCoin(resultAmount.toString());
    }
  }

  return (
    <main className="px-4">
      <fieldset className="fieldset">
        <legend className="fieldset-legend">Primary coin</legend>
        <div className="join">
          <select
            className="select"
            value={primaryCurrency}
            onChange={(e) => setPrimaryCurrency(e.target.value)}
            onInput={() => getCurrencyRates(primaryCurrency, "primary")}
          >
            {primaryCurrencies.map((value, key) => (
              <option key={key} value={value.iso_code}>
                {value.iso_code} ~ {value.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="input join-item"
            value={primaryCoin}
            onChange={(e) => calculateRate(e, "primary")}
          />
        </div>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Secondary coin</legend>
        <div className="join">
          <select
            className="select"
            value={secondaryCurrency}
            onChange={(e) => setSecondaryCurrency(e.target.value)}
          >
            <option value="" disabled>
              Select a currency
            </option>
            {primaryCurrency &&
              primaryCurrencies.map((value, key) => {
                return (
                  <option key={key} value={value.iso_code}>
                    {value.iso_code} ~ {value.name}
                  </option>
                );
              })}
          </select>
          <input
            type="text"
            className="input join-item"
            value={secondaryCoin}
            onChange={(e) => calculateRate(e, "secondary")}
          />
        </div>
      </fieldset>
    </main>
  );
}

export default App;
