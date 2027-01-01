// Real places, not invented ones: these mirror experience.ts/education in
// this same content layer. City-centre coordinates are public geographic
// data, not a fact about the owner, so they don't need a TODO_OWNER gate.
export interface Place {
  label: string;
  sublabel: string;
  lat: number;
  lng: number;
}

export const places: Place[] = [
  {
    label: "Gurugram, Haryana",
    sublabel: "Working at Torrins Anthem (ShopThumb)",
    lat: 28.4595,
    lng: 77.0266,
  },
  {
    label: "Agra, Uttar Pradesh",
    sublabel: "ERPDaddy Software Solutions \u00b7 FET Agra College",
    lat: 27.1767,
    lng: 78.0081,
  },
  {
    label: "Aligarh, Uttar Pradesh",
    sublabel: "DS Bal Mandir Sr. Sec. School",
    lat: 27.8974,
    lng: 78.088,
  },
];
