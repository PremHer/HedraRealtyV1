import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

export interface GeoLocationResult {
  ip: string;
  country?: string;
  region?: string;
  city?: string;
  isp?: string;
  lat?: number;
  lng?: number;
  isPrivate?: boolean;
}

export interface WorkplaceMatchResult {
  isMatch: boolean;
  distanceMeters?: number;
  matchedBy: 'GPS' | 'IP' | 'NONE';
  reason?: string;
}

@Injectable()
export class GeolocationService {
  private readonly logger = new Logger(GeolocationService.name);
  private readonly ipCache = new Map<string, { data: GeoLocationResult; timestamp: number }>();
  private readonly CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 horas

  /**
   * Extrae la dirección IP real del cliente considerando proxies y balanceadores
   */
  extractClientIp(req: any): string {
    const forwarded = req.headers?.['x-forwarded-for'];
    if (forwarded) {
      const ips = (typeof forwarded === 'string' ? forwarded : forwarded[0]).split(',');
      const candidate = ips[0].trim();
      if (candidate) return candidate;
    }

    const realIp = req.headers?.['x-real-ip'];
    if (realIp && typeof realIp === 'string') {
      return realIp.trim();
    }

    return req.ip || req.socket?.remoteAddress || req.connection?.remoteAddress || '127.0.0.1';
  }

  /**
   * Determina si una IP es de rango privado o loopback (local)
   */
  isPrivateIp(ip: string): boolean {
    const cleanIp = ip.replace(/^::ffff:/, '');
    if (cleanIp === '127.0.0.1' || cleanIp === '::1' || cleanIp === 'localhost') return true;
    if (cleanIp.startsWith('10.') || cleanIp.startsWith('192.168.')) return true;
    if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(cleanIp)) return true;
    return false;
  }

  /**
   * Obtiene la geolocalización de una IP mediante ip-api con fallback y caché en memoria
   */
  async lookupIp(ip: string): Promise<GeoLocationResult> {
    const cleanIp = ip.replace(/^::ffff:/, '');

    // Si es IP local o de desarrollo
    if (this.isPrivateIp(cleanIp)) {
      return {
        ip: cleanIp,
        country: 'Perú (Local/Red Interna)',
        region: 'Lima',
        city: 'Entorno Local',
        isp: 'Red Local / Loopback',
        lat: -12.0464,
        lng: -77.0428,
        isPrivate: true,
      };
    }

    // Verificar caché
    const cached = this.ipCache.get(cleanIp);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL_MS) {
      return cached.data;
    }

    try {
      const response = await axios.get(
        `http://ip-api.com/json/${cleanIp}?fields=status,message,country,regionName,city,isp,lat,lon,query`,
        { timeout: 3000 }
      );

      if (response.data && response.data.status === 'success') {
        const result: GeoLocationResult = {
          ip: cleanIp,
          country: response.data.country,
          region: response.data.regionName,
          city: response.data.city,
          isp: response.data.isp,
          lat: response.data.lat,
          lng: response.data.lon,
          isPrivate: false,
        };

        this.ipCache.set(cleanIp, { data: result, timestamp: Date.now() });
        return result;
      }
    } catch (error: any) {
      this.logger.warn(`No se pudo resolver la geolocalización de IP ${cleanIp}: ${error?.message}`);
    }

    // Fallback si falla el servicio externo
    const fallback: GeoLocationResult = {
      ip: cleanIp,
      country: 'Desconocido',
      region: 'Desconocido',
      city: 'Desconocido',
      isp: 'Desconocido',
      isPrivate: false,
    };
    return fallback;
  }

  /**
   * Calcula la distancia geodésica entre dos puntos (Fórmula de Haversine)
   * @returns Distancia en metros
   */
  calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Radio de la Tierra en metros
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  }

  /**
   * Compara una posición o IP contra una Sede de Trabajo y valida si coincide con la geocerca o IP autorizada
   */
  evaluateWorkplace(
    workplace: {
      id: string;
      nombre: string;
      latitud: number;
      longitud: number;
      radioMetros: number;
      ipsAutorizadas?: string | null;
    },
    clientLocation: {
      gpsLat?: number | null;
      gpsLng?: number | null;
      ipLat?: number | null;
      ipLng?: number | null;
      clientIp?: string;
    }
  ): WorkplaceMatchResult {
    // 1. Verificación por IP autorizada (si está configurada en la sede)
    if (workplace.ipsAutorizadas && clientLocation.clientIp) {
      const cleanClientIp = clientLocation.clientIp.replace(/^::ffff:/, '').trim();
      const authorizedIps = workplace.ipsAutorizadas
        .split(',')
        .map((ip) => ip.trim().replace(/^::ffff:/, ''));

      if (authorizedIps.includes(cleanClientIp)) {
        return {
          isMatch: true,
          distanceMeters: 0,
          matchedBy: 'IP',
          reason: `IP autorizada de la sede (${cleanClientIp})`,
        };
      }
    }

    // 2. Verificación por GPS (preferida)
    if (clientLocation.gpsLat != null && clientLocation.gpsLng != null) {
      const distance = this.calculateDistanceMeters(
        clientLocation.gpsLat,
        clientLocation.gpsLng,
        workplace.latitud,
        workplace.longitud
      );

      const isInside = distance <= workplace.radioMetros;
      return {
        isMatch: isInside,
        distanceMeters: distance,
        matchedBy: 'GPS',
        reason: isInside
          ? `Dentro de la geocerca de ${workplace.nombre} (${distance}m de ${workplace.radioMetros}m)`
          : `Fuera del radio de ${workplace.nombre} (${(distance / 1000).toFixed(2)} km de distancia)`,
      };
    }

    // 3. Verificación aproximada por IP (si no hay GPS)
    if (clientLocation.ipLat != null && clientLocation.ipLng != null) {
      const distance = this.calculateDistanceMeters(
        clientLocation.ipLat,
        clientLocation.ipLng,
        workplace.latitud,
        workplace.longitud
      );

      return {
        isMatch: distance <= workplace.radioMetros,
        distanceMeters: distance,
        matchedBy: 'NONE',
        reason: `Ubicación estimada por IP (${(distance / 1000).toFixed(2)} km aprox. a la sede)`,
      };
    }

    return {
      isMatch: false,
      matchedBy: 'NONE',
      reason: 'No se recibieron datos de ubicación',
    };
  }
}
