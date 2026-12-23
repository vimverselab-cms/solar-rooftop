/* config.js: the only file you need to edit for business settings. All rates and costs are indicative samples. */
'use strict';
const CONFIG = {
  brandName: "Rodmukhi Solar",
  tagline: "Rooftop solar, properly sized",
  refPrefix: "SL",
  whatsappNumber: "8801817807594",        // international format, no + or spaces
  whatsappHello: "Assalamu alaikum, I have a question about rooftop solar",
  currency: "৳",
  contact: { phone: "01817807594", email: "hello@rodmukhisolar.example", address: "House 22, Road 7, Sector 4, Uttara, Dhaka 1230", hours: "Saturday to Thursday, 9:00 to 18:00" },
  /* perUnit: average price of one unit (kWh) on the bill. sunHoursPerDay: yearly average of full sun. systemLoss: heat, dust, wiring and inverter. */
  tariff: { perUnit: 9.5, sunHoursPerDay: 4.2, systemLoss: 0.18, updated: "December 2026" },
  calculator: {
    minBill: 500, maxBill: 200000, defaultBill: 5000,
    minArea: 100, maxArea: 50000, sqftPerKw: 100,
    targetOffset: 0.8,                     // size the system for this share of the monthly units
    stepKw: 0.5, minKw: 1, bigKw: 100,     // systems above bigKw get a note about a separate design
    panelWatt: 550,
    costPerKw: { grid: 75000, backup: 130000 },   // sample installed cost, without and with battery
    batteryKwhPerKw: 1,
    co2PerUnit: 0.62                       // kg of CO2 for one grid unit
  },
  /* sqft: multiplies sqftPerKw. Panels lie closer together on a sloped tin roof than on tilted frames. */
  roofTypes: [
    { id: "concrete", label: "Flat concrete", sqft: 1 },
    { id: "tin", label: "Tin shed", sqft: 0.8 },
    { id: "other", label: "Tiled or mixed", sqft: 1.2 }
  ],
  survey: { leadDays: 2, maxDays: 45, closedDay: 5, closedName: "Friday", districts: ["Dhaka", "Gazipur", "Narayanganj", "Narsingdi", "Manikganj", "Munshiganj", "Tangail"] },
  storageKeys: { survey: "sl.survey.v1", calc: "sl.calc.v1", history: "sl.history.v1", tip: "sl.tip.v1", theme: "sl.theme.v1" }
};
