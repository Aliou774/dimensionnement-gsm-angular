import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';  // ← Ajout obligatoire pour *ngIf
import { TrafficService } from '../services/traffic.service';

@Component({
  selector: 'app-traffic',
  standalone: true,
  imports: [FormsModule, CommonModule],  // ← CommonModule ajouté ici
  templateUrl: './traffic.component.html',
  styleUrls: ['./traffic.component.css']
})
export class TrafficComponent {
  @Output() trafficChange = new EventEmitter<any>();

  erlangs = 20;
  density = 5;
  area = 100;
  reuse = 3;
  numFreq = 63;
  gos = 0.02;
  channels = 0;
  trx = 0;
  freqPerCell = 0;

  constructor(private trafficService: TrafficService) {}

  calculate() {
    this.channels = this.trafficService.requiredChannels(this.erlangs, this.gos);
    this.trx = this.trafficService.channelsToTRX(this.channels);
    this.freqPerCell = Math.floor(this.numFreq / this.reuse);

    this.trafficChange.emit({
      erlangs: this.erlangs,
      density: this.density,
      area: this.area,
      gos: this.gos,
      channels: this.channels,
      trx: this.trx,
      reuse: this.reuse,
      numFreq: this.numFreq,
      freqPerCell: this.freqPerCell
    });
  }
}