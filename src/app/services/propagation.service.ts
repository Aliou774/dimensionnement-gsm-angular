import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PropagationService {
  private aHm(f: number, hm: number): number {
    return (1.1 * Math.log10(f) - 0.7) * hm - (1.56 * Math.log10(f) - 0.8);
  }

  private lossUrban(f: number, hb: number, hm: number, d: number): number {
    return 69.55 + 26.16 * Math.log10(f) - 13.82 * Math.log10(hb) - this.aHm(f, hm) + (44.9 - 6.55 * Math.log10(hb)) * Math.log10(d);
  }

  computeRadius(f: number, hb: number, hm: number, environment: string, maxLoss: number, pBts: number, sensMs: number): number {
    // Ajuste maxLoss avec bilan (ex. feeder 3dB, ant 14dBi, div 5dB des TDs)
    const adjustedMaxLoss = pBts - 3 + 14 + 5 + Math.abs(sensMs); // Approx équilibré ~153 dB comme TD
    let d = 0.1;
    let loss = 0;
    while (d < 50) {
      loss = this.lossUrban(f, hb, hm, d);
      if (environment === 'suburban') {
        loss -= 2 * Math.pow(Math.log10(f / 28), 2) - 5.4;
      }
      if (environment === 'rural') {
        loss -= 4.78 * Math.pow(Math.log10(f), 2) + 18.33 * Math.log10(f) - 40.94;
      }
      if (loss > adjustedMaxLoss) break;
      d += 0.1;
    }
    return Number(d.toFixed(2));
  }
}