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
  fechaProgramada: Timestamp;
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

  /**
   * Crea una nueva promoción en la base de datos.
   * @param promocion Los datos de la promoción a crear.
   * @returns La promesa de la operación de escritura.
   */
  public async crearPromocion(promocion: Promocion): Promise<void> {
    const promocionConFechas: Promocion = {
      ...promocion,
      enviada: false,
      creacionDate: Timestamp.now()
    };
    return this.writeService.create(this.promocionesCollection, promocionConFechas);
  }

  /**
   * Obtiene todas las promociones ordenadas por fecha de creación.
   * @returns Un observable con la lista de promociones.
   */
  public getTodasLasPromociones() {
    const q = query(this.promocionesCollection, orderBy('creacionDate', 'desc'));
    return this.readService.read(q);
  }

  /**
   * Marca una promoción como enviada.
   * @param id El ID de la promoción.
   */
  public async marcarComoEnviada(id: string): Promise<void> {
    const promocionRef = this.writeService.doc(this.promocionesCollection, id);
    return this.writeService.update(promocionRef, { enviada: true });
  }

  /**
   * Obtiene las promociones que deben ser enviadas.
   * Este método es ideal para ser usado por una Cloud Function.
   */
  public getPromocionesPendientes() {
    const now = Timestamp.now();
    const q = query(
      this.promocionesCollection,
      where('enviada', '==', false),
      where('fechaProgramada', '<=', now)
    );
    return this.readService.read(q);
  }

  /**
   * Elimina una promoción por su ID.
   * @param id El ID de la promoción.
   */
  public async eliminarPromocion(id: string): Promise<void> {
    const promocionRef = this.writeService.doc(this.promocionesCollection, id);
    return this.writeService.delete(promocionRef);
  }
}
