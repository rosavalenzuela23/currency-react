export type Provider = {
  key: string;
  name: string;
  country_code: string;
  start_date: string;
  rate_type: string;
  end_date: string;
  data_url: string;
  pivot_currency: string;
  terms_url: string | null;
  publish_cadence: string;
  currencies: string[];
};
