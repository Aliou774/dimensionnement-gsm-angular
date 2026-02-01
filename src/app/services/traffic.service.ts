import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TrafficService {
  erlangB(A: number, m: number): number {
    let B = 1.0;
    for (let i = 1; i <= m; i++) {
      B = (A * B) / (i + A * B);
    }
    return B;
  }

  requiredChannels(A: number, gos: number): number {
    let m = 1;
    while (this.erlangB(A, m) > gos) {
      m++;
    }
    return m;
  }

  channelsToTRX(channels: number): number {
    const channelsPerTRX = 5; // 8 TS -1 BCCH -2 SDCCH (comme TD)
    return Math.ceil(channels / channelsPerTRX);
  }

  // Nouvelle fonction : Inverse Erlang B (trouve max A pour N channels et gos)
  inverseErlangB(m: number, gos: number): number {
    let A = 0;
    let low = 0;
    let high = m * 10; // Approximation initiale
    while (high - low > 0.01) {
      A = (low + high) / 2;
      if (this.erlangB(A, m) > gos) {
        high = A;
      } else {
        low = A;
      }
    }
    return A;
  }
}