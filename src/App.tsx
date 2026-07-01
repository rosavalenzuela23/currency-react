import { useEffect, useRef, useState } from "react";
import "./App.css";
import type { Currency, Rate } from "./types";
import { convert, dinero, multiply, toDecimal } from "dinero.js";

function App() {
  const allCurrencies = useRef<Currency[]>([]);
  const [primaryCurrencies, setPrimaryCurrencies] = useState<Currency[]>([]);
  const [_, setSecondaryCurrencies] = useState<Currency[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>("");
  const [secondaryCurrency, setSecondaryCurrency] = useState<string>("");
  const [primaryCoin, setPrimaryCoin] = useState<string>("");
  const [secondaryCoin, setSecondaryCoin] = useState<string>("");

  useEffect(() => {
    fetch("https://api.frankfurter.dev/v2/currencies").then((response) =>
      response.json().then((data) => {
        allCurrencies.current = data;
        setPrimaryCurrencies(allCurrencies.current);
      }),
    );
  }, []);

  async function getCurrencyRates(currency: string, from: "primary" | "secondary") {
    const response = await fetch(`https://api.frankfurter.dev/v2/rates/${currency}`);
    const data = await response.json();

    setRates(data);
    if (from === "primary") {
      setSecondaryCurrencies(allCurrencies.current.filter((rate) => rate.iso_code !== currency));
    }
  }

  function calculateRate(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    const rate = parseFloat(rates.find((rate) => rate.quote === secondaryCurrency)?.rate);
    setPrimaryCoin(value);

    if (!rate || !value) return;

    const amount = dinero({
      amount: parseFloat(value),
      currency: {
        code: primaryCurrency,
        base: 10,
        exponent: 2,
      },
    });

    setSecondaryCoin(
      toDecimal(
        convert(
          amount,
          {
            base: 10,
            code: secondaryCurrency,
            exponent: 2,
          },
          {
            [secondaryCurrency]: {
              amount: rate * 10000,
              scale: 2,
            },
          },
        ),
      ),
    );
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
            onChange={calculateRate}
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
            onChange={(e) => setSecondaryCoin(e.target.value)}
          />
        </div>
      </fieldset>
    </main>
  );
}

export default App;
