import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-parameters',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './parameters.component.html',
  styleUrls: ['./parameters.component.css']
})
export class ParametersComponent {
  @Output() paramsChange = new EventEmitter<any>();
  environment = 'urban';
  params = {
    frequency: 900,
    hb: 30,
    hm: 1.5,
    environment: 'urban',
    pBts: 39,
    feederLoss: 3,
    antennaGain: 14,
    diversityGain: 5,
    sensMs: -103
  };

  emitChange() {
    this.params.environment = this.environment;
    this.paramsChange.emit(this.params);
  }
}