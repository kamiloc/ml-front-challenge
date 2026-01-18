import type { Country } from '@shared/types/country.types.js';

// TODO: Replace with actual meli-countries API integration
const MOCK_COUNTRIES: Country[] = [
  {
    id: 'AR',
    name: 'Argentina',
    code: 'AR',
    locale: 'es-AR',
    currency: 'ARS',
    domain: 'mercadolibre.com.ar',
  },
  {
    id: 'BR',
    name: 'Brasil',
    code: 'BR',
    locale: 'pt-BR',
    currency: 'BRL',
    domain: 'mercadolivre.com.br',
  },
  {
    id: 'MX',
    name: 'México',
    code: 'MX',
    locale: 'es-MX',
    currency: 'MXN',
    domain: 'mercadolibre.com.mx',
  },
  {
    id: 'CO',
    name: 'Colombia',
    code: 'CO',
    locale: 'es-CO',
    currency: 'COP',
    domain: 'mercadolibre.com.co',
  },
  {
    id: 'CL',
    name: 'Chile',
    code: 'CL',
    locale: 'es-CL',
    currency: 'CLP',
    domain: 'mercadolibre.cl',
  },
  {
    id: 'UY',
    name: 'Uruguay',
    code: 'UY',
    locale: 'es-UY',
    currency: 'UYU',
    domain: 'mercadolibre.com.uy',
  },
];

export class CountryService {
  async getAllCountries(): Promise<Country[]> {
    await this.simulateDelay();
    return [...MOCK_COUNTRIES];
  }

  async getCountryById(countryId: string): Promise<Country | null> {
    await this.simulateDelay();
    return MOCK_COUNTRIES.find((c) => c.id === countryId) ?? null;
  }

  async getCountryByDomain(domain: string): Promise<Country | null> {
    await this.simulateDelay();
    return MOCK_COUNTRIES.find((c) => c.domain === domain) ?? null;
  }

  async getCountriesForSelect(): Promise<Array<{ id: string; name: string }>> {
    const countries = await this.getAllCountries();
    return countries.map(({ id, name }) => ({ id, name }));
  }

  async isValidCountry(countryId: string): Promise<boolean> {
    const country = await this.getCountryById(countryId);
    return country !== null;
  }

  async getLocaleForCountry(countryId: string): Promise<string | null> {
    const country = await this.getCountryById(countryId);
    return country?.locale ?? null;
  }

  private async simulateDelay(ms: number = 50): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const countryService = new CountryService();
