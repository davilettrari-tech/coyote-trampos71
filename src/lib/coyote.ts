export const BRAND = {
  name: "COYOTE TRAMPOS",
  whatsappNumber: "5544999702161",
  whatsappDisplay: "44 99970-2161",
  tagline: "Protegendo o que é nosso",
};

export function whatsappLink(message: string) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export type Bank = string;

export type CardTone = "red" | "steel" | "dark" | "crimson";

export type CardItemData = {
  id: number;
  bank: Bank;
  tone: CardTone;
  accent: string;
  holder: string;
  total: string;
  available: string;
  used: number;
  price: string;
  expires: string;
};

export const consulCards: CardItemData[] = [
  { id: 1, bank: "Nubank", tone: "red", accent: "Gold", holder: "N. S. ALMEIDA", total: "R$ 4.500,00", available: "R$ 1.795,00", used: 60.1, price: "R$ 141,75", expires: "06/2031" },
  { id: 2, bank: "Santander", tone: "crimson", accent: "Gold", holder: "W. G. DE SOUZA", total: "R$ 27.170,00", available: "R$ 15.729,00", used: 42.1, price: "R$ 258,50", expires: "12/2032" },
  { id: 3, bank: "Inter", tone: "steel", accent: "Black", holder: "A. P. PINHEIRO", total: "R$ 8.900,00", available: "R$ 5.475,00", used: 38.5, price: "R$ 187,90", expires: "09/2030" },
  { id: 4, bank: "C6 Bank", tone: "dark", accent: "Carbon", holder: "M. M. GONÇALVES", total: "R$ 12.000,00", available: "R$ 8.640,00", used: 28, price: "R$ 203,40", expires: "04/2032" },
];

export const fullCards: CardItemData[] = [
  { id: 101, bank: "Nubank", tone: "crimson", accent: "Platinum FULL", holder: "DADOS COMPLETOS", total: "R$ 15.000,00", available: "R$ 12.400,00", used: 17.3, price: "R$ 320,00", expires: "08/2033" },
  { id: 102, bank: "Santander", tone: "red", accent: "Black FULL", holder: "DADOS COMPLETOS", total: "R$ 32.500,00", available: "R$ 24.100,00", used: 25.8, price: "R$ 480,00", expires: "03/2032" },
  { id: 103, bank: "Inter", tone: "dark", accent: "Gold FULL", holder: "DADOS COMPLETOS", total: "R$ 9.800,00", available: "R$ 7.900,00", used: 19.4, price: "R$ 265,00", expires: "11/2031" },
  { id: 104, bank: "C6 Bank", tone: "steel", accent: "Carbon FULL", holder: "DADOS COMPLETOS", total: "R$ 21.000,00", available: "R$ 17.850,00", used: 15, price: "R$ 395,00", expires: "05/2034" },
];
