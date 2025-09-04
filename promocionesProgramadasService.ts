// src/app/lidertech-lib-central/services/promociones-programadas.service.ts
import { Injectable, inject } from '@angular/core';
import { WriteService } from './write.service'; // Asumiendo que usas tu WriteService
import { ReadService } from './read.service'; // Asumiendo que usas tu ReadService
import { Promocion } from '../interfaces/promocion.interface';
import { collection, orderBy, query, where, Timestamp } from 'firebase/firestore';


// src/app/lidertech-lib-central/interfaces/promocion.interface.ts
import { Timestamp } from 'firebase/firestore';

export interface Promocion {
  id?: string;
  titulo: string;
  mensaje: string;
  enlace: string;
  imagenUrl?: string;
  fechaInicio: Timestamp; // Fecha de inicio de la promoción
  fechaFin: Timestamp; // Fecha de finalización de la promoción
  enviada: boolean;
  creacionDate: Timestamp;
}

@Injectable({
  providedIn: 'root',
})
export class PromocionesProgramadasService {
  private readonly writeService = inject(WriteService);
  private readonly readService = inject(ReadService);
  private readonly promocionesCollection = collection(this.writeService.firestore, 'promociones');

  public async crearPromocion(promocion: Promocion): Promise<void> {
    const promocionConFechas: Promocion = {
      ...promocion,
      enviada: false,
      creacionDate: Timestamp.now()
    };
    return this.writeService.create(this.promocionesCollection, promocionConFechas);
  }

  // ... Otros métodos del servicio
  /*** Obtiene las promociones que están activas dentro del rango de fechas actual.  * Este método es ideal para ser usado por una Cloud Function.  */
  public getPromocionesActivas() {
    const now = Timestamp.now();
    const q = query(
      this.promocionesCollection,
      where('enviada', '==', false),
      where('fechaInicio', '<=', now),
      where('fechaFin', '>=', now)
    );
    return this.readService.read(q);
  }
}
