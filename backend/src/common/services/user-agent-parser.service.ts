import { Injectable } from '@nestjs/common';

export interface ParsedUserAgent {
  browser: string;
  os: string;
  device: 'Desktop' | 'Mobile' | 'Tablet' | 'Desconocido';
}

@Injectable()
export class UserAgentParserService {
  parse(userAgent: string | undefined): ParsedUserAgent {
    if (!userAgent) {
      return {
        browser: 'Desconocido',
        os: 'Desconocido',
        device: 'Desconocido',
      };
    }

    const ua = userAgent;

    // Detectar Dispositivo
    let device: 'Desktop' | 'Mobile' | 'Tablet' | 'Desconocido' = 'Desktop';
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
      device = 'Tablet';
    } else if (
      /Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(
        ua
      )
    ) {
      device = 'Mobile';
    }

    // Detectar Sistema Operativo
    let os = 'Otro SO';
    if (/Windows NT 10.0/i.test(ua)) os = 'Windows 10/11';
    else if (/Windows NT 6.3/i.test(ua)) os = 'Windows 8.1';
    else if (/Windows NT 6.2/i.test(ua)) os = 'Windows 8';
    else if (/Windows NT 6.1/i.test(ua)) os = 'Windows 7';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Android\s([0-9\.]+)/i.test(ua)) {
      const match = ua.match(/Android\s([0-9\.]+)/i);
      os = `Android ${match ? match[1] : ''}`.trim();
    } else if (/iPhone OS\s([0-9_]+)/i.test(ua)) {
      const match = ua.match(/iPhone OS\s([0-9_]+)/i);
      os = `iOS ${match ? match[1].replace(/_/g, '.') : ''}`.trim();
    } else if (/Mac OS X\s([0-9_]+)/i.test(ua)) {
      const match = ua.match(/Mac OS X\s([0-9_]+)/i);
      os = `macOS ${match ? match[1].replace(/_/g, '.') : ''}`.trim();
    } else if (/Linux/i.test(ua)) os = 'Linux';

    // Detectar Navegador
    let browser = 'Otro Navegador';
    if (/Edg\/([0-9\.]+)/i.test(ua)) {
      const match = ua.match(/Edg\/([0-9\.]+)/i);
      browser = `Edge ${match ? match[1].split('.')[0] : ''}`.trim();
    } else if (/OPR\/([0-9\.]+)/i.test(ua) || /Opera/i.test(ua)) {
      const match = ua.match(/OPR\/([0-9\.]+)/i);
      browser = `Opera ${match ? match[1].split('.')[0] : ''}`.trim();
    } else if (/Chrome\/([0-9\.]+)/i.test(ua) && !/Chromium/i.test(ua)) {
      const match = ua.match(/Chrome\/([0-9\.]+)/i);
      browser = `Chrome ${match ? match[1].split('.')[0] : ''}`.trim();
    } else if (/Safari\/([0-9\.]+)/i.test(ua) && !/Chrome/i.test(ua)) {
      const match = ua.match(/Version\/([0-9\.]+)/i);
      browser = `Safari ${match ? match[1].split('.')[0] : ''}`.trim();
    } else if (/Firefox\/([0-9\.]+)/i.test(ua)) {
      const match = ua.match(/Firefox\/([0-9\.]+)/i);
      browser = `Firefox ${match ? match[1].split('.')[0] : ''}`.trim();
    }

    return {
      browser,
      os,
      device,
    };
  }
}
