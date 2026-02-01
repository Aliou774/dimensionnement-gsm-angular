import { Component, AfterViewInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { PropagationService } from '../services/propagation.service';
import { TrafficService } from '../services/traffic.service';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})
export class MapComponent implements AfterViewInit, OnChanges {
  @Input() params: any;
  @Input() traffic: any;

  public map!: L.Map;
  public btsMarkers: L.Marker[] = [];
  private coverageCircles: L.Circle[] = [];
  private capacityCircles: L.Circle[] = [];

  radiusCoverageKm = 0;
  radiusCapacityKm = 0;
  radiusRealKm = 0;
  numBts = 0;
  errorMessage = '';

  showBtsInput = false;
  latitude = 14.7167;
  longitude = -17.4677;

  readonly INFINITY = Number.POSITIVE_INFINITY;

  private btsIcon = L.icon({
    iconUrl: 'assets/images/bts-icon.png',
    iconSize: [50, 80],
    iconAnchor: [25, 80],
    popupAnchor: [0, -80]
  });

  constructor(
    private propService: PropagationService,
    private trafficService: TrafficService
  ) {}

  ngAfterViewInit(): void {
    this.map = L.map('map').setView([14.7167, -17.4677], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(this.map);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['params'] || changes['traffic']) {
      this.calculateAll();
      this.updateAllBTS();
    }
  }

  openBtsInput() {
    this.showBtsInput = true;
  }

  placeBTSFromInput() {
    if (this.latitude && this.longitude) {
      const latlng = L.latLng(this.latitude, this.longitude);
      this.placeBTS(latlng);
      this.showBtsInput = false;
    }
  }

  placeBTS(latlng: L.LatLng) {
    this.calculateAll();

    if (this.errorMessage) return;

    const marker = L.marker(latlng, { icon: this.btsIcon }).addTo(this.map).bindPopup('BTS placée').openPopup();
    this.btsMarkers.push(marker);

    const coverage = L.circle(latlng, { radius: this.radiusCoverageKm * 1000, color: 'blue', fillOpacity: 0.15 }).addTo(this.map);
    this.coverageCircles.push(coverage);

    const capacity = L.circle(latlng, { radius: this.radiusCapacityKm * 1000, color: 'orange', fillOpacity: 0.15 }).addTo(this.map);
    this.capacityCircles.push(capacity);

    this.drawHex(latlng, this.radiusRealKm);
  }

  updateAllBTS() {
    for (let i = 0; i < this.btsMarkers.length; i++) {
      const latlng = this.btsMarkers[i].getLatLng();
      if (this.coverageCircles[i]) this.map.removeLayer(this.coverageCircles[i]);
      if (this.capacityCircles[i]) this.map.removeLayer(this.capacityCircles[i]);

      this.coverageCircles[i] = L.circle(latlng, { radius: this.radiusCoverageKm * 1000, color: 'blue', fillOpacity: 0.15 }).addTo(this.map);
      this.capacityCircles[i] = L.circle(latlng, { radius: this.radiusCapacityKm * 1000, color: 'orange', fillOpacity: 0.15 }).addTo(this.map);
    }
  }

  calculateAll() {
    this.errorMessage = '';
    this.radiusCoverageKm = 0;
    this.radiusCapacityKm = 0;
    this.radiusRealKm = 0;
    this.numBts = 0;

    if (!this.params) {
      this.errorMessage = 'Veuillez configurer les paramètres radio.';
      return;
    }

    this.radiusCoverageKm = this.propService.computeRadius(
      this.params.frequency || 900,
      this.params.hb || 30,
      this.params.hm || 1.5,
      this.params.environment || 'urban',
      this.params.maxLoss || 147,
      this.params.pBts || 39,
      this.params.sensMs || -103
    );

    if (!this.traffic || this.traffic.erlangs == null || this.traffic.area == null || this.traffic.density == null || this.traffic.gos == null || this.traffic.numFreq == null || this.traffic.reuse == null) {
      this.errorMessage = 'Veuillez remplir tous les champs du dimensionnement trafic et cliquer sur "Calculer".';
      return;
    }

    if (this.traffic.erlangs <= 0 || this.traffic.density <= 0 || this.traffic.reuse <= 0) {
      this.errorMessage = 'Trafic, densité et motif de réutilisation doivent être > 0.';
      return;
    }

    const freqPerCell = Math.floor(this.traffic.numFreq / this.traffic.reuse);
    const channelsPerCell = freqPerCell * 8 - 3;
    const maxTrafficPerCell = this.trafficService.inverseErlangB(channelsPerCell, this.traffic.gos);
    const maxAreaPerCell = maxTrafficPerCell / this.traffic.density;
    this.radiusCapacityKm = Math.sqrt(maxAreaPerCell / (3 * Math.sqrt(3) / 2));

    this.radiusRealKm = Math.min(this.radiusCoverageKm, this.radiusCapacityKm);

    const cellArea = (3 * Math.sqrt(3) / 2) * Math.pow(this.radiusRealKm, 2); // Correction : surface exacte hexagone
    this.numBts = cellArea > 0 ? Math.ceil(this.traffic.area / cellArea) : this.INFINITY;
  }

  drawHex(center: L.LatLng, r: number) {
    if (r <= 0) return;

    // Correction : utilisation du rayon réel pour un hexagone proportionnel
    const points: L.LatLng[] = [];
    for (let i = 0; i < 6; i++) {
      const angle_deg = 60 * i + 30; // Rotation pour pointe en haut
      const angle_rad = Math.PI / 180 * angle_deg;
      const lat2 = center.lat + (r * 1000 / 111111) * Math.cos(angle_rad);
      const lng2 = center.lng + (r * 1000 / 111111) / Math.cos(center.lat * Math.PI / 180) * Math.sin(angle_rad);
      points.push(L.latLng(lat2, lng2));
    }
    L.polygon(points, { color: 'green', weight: 3, fillOpacity: 0.2 }).addTo(this.map);
  }
}