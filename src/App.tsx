import { useEffect, useRef, useState } from "react";
import "./App.css";
import type { Currency, Rate } from "./types";
import currency from "currency.js";

function App() {
  // ECB = European Central Bank
  const defaultProvider = "ECB";
  const rates = useRef<Rate[]>([]);
  const allCurrencies = useRef<Currency[]>([]);
  const [primaryCurrencies, setPrimaryCurrencies] = useState<Currency[]>([]);
  const [_, setSecondaryCurrencies] = useState<Currency[]>([]);
  const [primaryCurrency, setPrimaryCurrency] = useState<string>("");
  const secondaryCurrency = useRef<string>("");
  const [primaryCoin, setPrimaryCoin] = useState<string>("");
  const [secondaryCoin, setSecondaryCoin] = useState<string>("");

  async function getCurrencyRates(currency: string, from: "primary" | "secondary") {
    const response = await fetch(
      `https://api.frankfurter.dev/v2/rates?base=${currency}&providers=${defaultProvider}`,
    );
    const data = await response.json();

    rates.current = data;
    if (from === "primary") {
      setSecondaryCurrencies(allCurrencies.current.filter((rate) => rate.iso_code !== currency));
    }

    if (primaryCoin && secondaryCoin) recalculateRate(from);
  }

  function calculateRate(value: string | undefined, from: "primary" | "secondary") {
    const rate = parseFloat(
      rates.current.find((rate) => rate.quote === secondaryCurrency.current)?.rate || "0",
    );

    if (from === "primary") {
      setPrimaryCoin(value!);
    } else if (from === "secondary") {
      setSecondaryCoin(value!);
    }

    if (!rate || !value) return;

    const amount = currency(parseFloat(value), {
      precision: 2,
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

  function recalculateRate(from: "primary" | "secondary") {
    if (from === "primary") {
      calculateRate(primaryCoin, "primary");
    } else {
      calculateRate(secondaryCoin, "secondary");
    }
  }

  // Loads initial data
  useEffect(() => {
    fetch(`https://api.frankfurter.dev/v2/currencies?providers=${defaultProvider}`).then(
      (response) =>
        response.json().then(async (data) => {
          allCurrencies.current = data;
          setPrimaryCurrencies(allCurrencies.current);
          setPrimaryCurrency("USD");
          await getCurrencyRates("USD", "primary");
        }),
    );
  }, []);

  return (
    <main className="px-4 w-[400px] h-[180px]">
      <fieldset className="fieldset">
        <legend className="fieldset-legend">Primary coin</legend>
        <div className="join">
          <select
            name="primary-currency"
            className="select"
            value={primaryCurrency}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              getCurrencyRates(e.target.value, "primary");
              setPrimaryCurrency(e.target.value);
            }}
          >
            {primaryCurrencies.map((value, key) => (
              <option key={key} value={value.iso_code}>
                {value.iso_code} ~ {value.name}
              </option>
            ))}
          </select>
          <input
            name="primary-amount"
            type="text"
            className="input join-item"
            value={primaryCoin}
            onChange={(e) => calculateRate(e.target.value, "primary")}
          />
        </div>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Secondary coin</legend>
        <div className="join">
          <select
            name="secondary-currency"
            className="select"
            value={secondaryCurrency.current}
            onChange={(e) => {
              secondaryCurrency.current = e.target.value;
              calculateRate(primaryCoin, "primary");
            }}
          >
            <option value="" disabled>
              Select a main currency
            </option>
            {primaryCurrency &&
              primaryCurrencies.map((value, key) => {
                // CAN'T be the same currency
                if (primaryCurrency === value.iso_code) return;
                // CAN'T be if primary currency doesn't have a rate for it
                if (!rates.current.find((rate) => rate.quote === value.iso_code)) return;

                return (
                  <option key={key} value={value.iso_code}>
                    {value.iso_code} ~ {value.name}
                  </option>
                );
              })}
          </select>
          <input
            name="secondary-amount"
            type="text"
            className="input join-item"
            value={secondaryCoin}
            onChange={(e) => calculateRate(e.target.value, "secondary")}
          />
        </div>
      </fieldset>
    </main>
  );
}

export default App;
