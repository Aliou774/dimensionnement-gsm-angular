import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { MapComponent } from './map/map.component';
import { ParametersComponent } from './parameters/parameters.component';
import { TrafficComponent } from './traffic/traffic.component';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MapComponent, ParametersComponent, TrafficComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit {
  @ViewChild(MapComponent) mapComponent!: MapComponent;

  params: any = {
    frequency: 900,
    hb: 30,
    hm: 1.5,
    environment: 'urban',
    feederLoss: 3,
    antennaGain: 14,
    diversityGain: 5,
    sensMs: -103
  };

  traffic: any = {
    erlangs: 1600,
    area: 500,
    density: 5,
    gos: 0.01,
    numFreq: 63,
    reuse: 3
  };

  onParamsChange(event: any) {
    this.params = { ...event };
  }

  onTrafficChange(event: any) {
    this.traffic = { ...event };
  }

  ngAfterViewInit(): void {}

  refreshPage() {
    location.reload(); // Bouton actualiser
  }

  async generateReport() {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 128);
    doc.text('Rapport de Dimensionnement GSM', pageWidth / 2, 25, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Date : ${new Date().toLocaleDateString('fr-FR')}`, 20, 35);
    doc.text('Outil réalisé par [Ton Nom] - UCAD/ESP', 20, 42);

    doc.setDrawColor(0, 0, 128);
    doc.setLineWidth(0.5);
    doc.line(20, 48, pageWidth - 20, 48);

    let y = 55;

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 128);
    doc.text('1. Paramètres Radio Saisis', 20, y);
    y += 10;
    doc.setFontSize(11);
    const radioKeys = ['frequency', 'hb', 'hm', 'environment', 'feederLoss', 'antennaGain', 'diversityGain', 'sensMs'];
    radioKeys.forEach(key => {
      const label = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
      const value = (this.params as any)[key] ?? 'Non défini';
      doc.text(`${label} : ${value}`, 30, y);
      y += 7;
    });

    y += 10;

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 128);
    doc.text('2. Paramètres Trafic Saisis', 20, y);
    y += 10;
    doc.setFontSize(11);
    const trafficKeys = ['erlangs', 'area', 'density', 'gos', 'numFreq', 'reuse'];
    trafficKeys.forEach(key => {
      const label = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
      const value = (this.traffic as any)[key] ?? 'Non défini';
      doc.text(`${label} : ${value}`, 30, y);
      y += 7;
    });

    y += 10;

    if (this.mapComponent) {
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 128);
      doc.text('3. Résultats du Dimensionnement', 20, y);
      y += 10;
      doc.setFontSize(11);
      doc.text(`Rayon de couverture : ${this.mapComponent.radiusCoverageKm.toFixed(2)} km`, 30, y); y += 8;
      doc.text(`Rayon limité par capacité : ${this.mapComponent.radiusCapacityKm.toFixed(2)} km`, 30, y); y += 8;
      doc.text(`Rayon réel de cellule : ${this.mapComponent.radiusRealKm.toFixed(2)} km`, 30, y); y += 8;
      const btsText = this.mapComponent.numBts === Number.POSITIVE_INFINITY ? 'Non calculable' : this.mapComponent.numBts.toString();
      doc.text(`Nombre de BTS nécessaires : ${btsText}`, 30, y);
    }

    doc.addPage();
    y = 20;
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 128);
    doc.text('4. Carte avec les BTS Placées', 20, y);
    y += 15;

    const mapElement = document.getElementById('map');
    if (mapElement && this.mapComponent?.btsMarkers.length > 0) {
      try {
        this.mapComponent.map.invalidateSize();
        await new Promise(resolve => setTimeout(resolve, 2000));
        const canvas = await html2canvas(mapElement, { scale: 2, useCORS: true, allowTaint: true });
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pageWidth - 40;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        doc.addImage(imgData, 'PNG', 20, y, imgWidth, imgHeight);
      } catch (e) {
        doc.setTextColor(200, 0, 0);
        doc.text('Erreur capture carte.', 30, y + 20);
      }
    } else {
      doc.setTextColor(100, 100, 100);
      doc.text('Aucune BTS placée.', 30, y + 20);
    }

    doc.setDrawColor(0, 0, 128);
    doc.setLineWidth(0.5);
    doc.line(20, pageHeight - 20, pageWidth - 20, pageHeight - 20);
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text('Projet Ingénierie des Réseaux Mobile - Dr Mangoné FALL - UCAD/ESP 2025/2026', pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.save('rapport_dimensionnement.pdf');
  }
}