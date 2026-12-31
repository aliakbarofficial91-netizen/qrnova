export type QRTypeId =
  | 'url'
  | 'text'
  | 'wifi'
  | 'email'
  | 'phone'
  | 'sms'
  | 'whatsapp'
  | 'vcard'
  | 'location'
  | 'youtube'
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'twitter'
  | 'event';

export interface QRTypeMeta {
  id: QRTypeId;
  label: string;
  shortLabel: string;
  description: string;
  category: 'Core' | 'Contact' | 'Social';
}

export const QR_TYPES: QRTypeMeta[] = [
  {id: 'url', label: 'Website URL', shortLabel: 'URL', description: 'Link to any web page or landing page', category: 'Core'},
  {id: 'text', label: 'Plain Text', shortLabel: 'Text', description: 'Display any short note, code, or message', category: 'Core'},
  {id: 'wifi', label: 'Wi-Fi Network', shortLabel: 'Wi-Fi', description: 'Share network access without typing passwords', category: 'Core'},
  {id: 'email', label: 'Email', shortLabel: 'Email', description: 'Open a pre-filled email draft', category: 'Contact'},
  {id: 'phone', label: 'Phone Number', shortLabel: 'Phone', description: 'Start a voice call on mobile devices', category: 'Contact'},
  {id: 'sms', label: 'SMS Message', shortLabel: 'SMS', description: 'Compose a text message with a recipient', category: 'Contact'},
  {id: 'whatsapp', label: 'WhatsApp', shortLabel: 'WhatsApp', description: 'Open a WhatsApp chat with an optional message', category: 'Contact'},
  {id: 'vcard', label: 'vCard Contact', shortLabel: 'vCard', description: 'Save a full contact card to a phone', category: 'Contact'},
  {id: 'location', label: 'Location / Maps', shortLabel: 'Maps', description: 'Point to coordinates or a Google Maps link', category: 'Core'},
  {id: 'youtube', label: 'YouTube', shortLabel: 'YouTube', description: 'Share a channel handle or video link', category: 'Social'},
  {id: 'instagram', label: 'Instagram', shortLabel: 'Instagram', description: 'Link directly to an Instagram profile', category: 'Social'},
  {id: 'facebook', label: 'Facebook', shortLabel: 'Facebook', description: 'Direct people to a Facebook page or profile', category: 'Social'},
  {id: 'linkedin', label: 'LinkedIn', shortLabel: 'LinkedIn', description: 'Share a personal or company LinkedIn URL', category: 'Social'},
  {id: 'twitter', label: 'X / Twitter', shortLabel: 'X / Twitter', description: 'Open an X profile or specific post', category: 'Social'},
  {id: 'event', label: 'Calendar Event', shortLabel: 'Event', description: 'Add an event with time and venue to calendars', category: 'Core'},
];

export interface QRFormState {
  url: string;
  text: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: 'WPA' | 'WEP' | 'nopass';
  wifiHidden: boolean;
  emailTo: string;
  emailSubject: string;
  emailBody: string;
  phoneNumber: string;
  smsPhone: string;
  smsMessage: string;
  whatsappPhone: string;
  whatsappMessage: string;
  vcardFirstName: string;
  vcardLastName: string;
  vcardOrg: string;
  vcardTitle: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardWebsite: string;
  vcardAddress: string;
  locationMode: 'url' | 'coords';
  locationUrl: string;
  locationLat: string;
  locationLng: string;
  youtubeUrl: string;
  instagramHandle: string;
  facebookUrl: string;
  linkedinUrl: string;
  twitterHandle: string;
  eventTitle: string;
  eventStart: string;
  eventEnd: string;
  eventLocation: string;
  eventDescription: string;
}

export const INITIAL_QR_FORM: QRFormState = {
  url: 'https://qrnova.app',
  text: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  emailTo: '',
  emailSubject: '',
  emailBody: '',
  phoneNumber: '',
  smsPhone: '',
  smsMessage: '',
  whatsappPhone: '',
  whatsappMessage: '',
  vcardFirstName: '',
  vcardLastName: '',
  vcardOrg: '',
  vcardTitle: '',
  vcardPhone: '',
  vcardEmail: '',
  vcardWebsite: '',
  vcardAddress: '',
  locationMode: 'url',
  locationUrl: '',
  locationLat: '',
  locationLng: '',
  youtubeUrl: '',
  instagramHandle: '',
  facebookUrl: '',
  linkedinUrl: '',
  twitterHandle: '',
  eventTitle: '',
  eventStart: '',
  eventEnd: '',
  eventLocation: '',
  eventDescription: '',
};

export interface BuildPayloadResult {
  payload: string;
  error: string | null;
}

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function escapeVCard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function isValidUrl(raw: string): boolean {
  try {
    const candidate = normalizeUrl(raw);
    const parsed = new URL(candidate);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

function toICSDate(value: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(
    date.getUTCHours()
  )}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

export function buildQRPayload(type: QRTypeId, form: QRFormState): BuildPayloadResult {
  switch (type) {
    case 'url': {
      const value = form.url.trim();
      if (!value) return {payload: '', error: 'Enter a website URL to generate a QR code.'};
      if (!isValidUrl(value)) return {payload: '', error: 'Enter a valid URL such as https://example.com.'};
      return {payload: normalizeUrl(value), error: null};
    }

    case 'text': {
      const value = form.text;
      if (!value.trim()) return {payload: '', error: 'Enter text to encode into your QR code.'};
      if (value.length > 2000) return {payload: '', error: 'Keep text under 2,000 characters for reliable scanning.'};
      return {payload: value, error: null};
    }

    case 'wifi': {
      const ssid = form.wifiSsid.trim();
      if (!ssid) return {payload: '', error: 'Enter your Wi-Fi network name (SSID).'};
      if (form.wifiEncryption !== 'nopass' && !form.wifiPassword) {
        return {payload: '', error: 'Enter the Wi-Fi password or choose "No Password".'};
      }
      const hidden = form.wifiHidden ? 'true' : 'false';
      const pwd = form.wifiEncryption === 'nopass' ? '' : escapeWifi(form.wifiPassword);
      return {
        payload: `WIFI:T:${form.wifiEncryption};S:${escapeWifi(ssid)};P:${pwd};H:${hidden};;`,
        error: null,
      };
    }

    case 'email': {
      const to = form.emailTo.trim();
      if (!to) return {payload: '', error: 'Enter a recipient email address.'};
      if (!isValidEmail(to)) return {payload: '', error: 'Enter a valid email address.'};
      const params = new URLSearchParams();
      if (form.emailSubject.trim()) params.set('subject', form.emailSubject.trim());
      if (form.emailBody.trim()) params.set('body', form.emailBody.trim());
      const qs = params.toString();
      return {payload: `mailto:${to}${qs ? `?${qs}` : ''}`, error: null};
    }

    case 'phone': {
      const cleaned = form.phoneNumber.replace(/[^\d+]/g, '');
      if (!cleaned || cleaned.replace(/\D/g, '').length < 5) {
        return {payload: '', error: 'Enter a valid phone number including country code if needed.'};
      }
      return {payload: `tel:${cleaned}`, error: null};
    }

    case 'sms': {
      const cleaned = form.smsPhone.replace(/[^\d+]/g, '');
      if (!cleaned || cleaned.replace(/\D/g, '').length < 5) {
        return {payload: '', error: 'Enter a valid recipient phone number for SMS.'};
      }
      const body = form.smsMessage.trim();
      return {payload: `SMSTO:${cleaned}:${body}`, error: null};
    }

    case 'whatsapp': {
      const digits = form.whatsappPhone.replace(/\D/g, '');
      if (digits.length < 7) {
        return {payload: '', error: 'Enter a WhatsApp number with country code (digits only or with +).'};
      }
      const text = form.whatsappMessage.trim();
      return {
        payload: `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`,
        error: null,
      };
    }

    case 'vcard': {
      const first = form.vcardFirstName.trim();
      const last = form.vcardLastName.trim();
      if (!first && !last && !form.vcardOrg.trim()) {
        return {payload: '', error: 'Enter at least a first name, last name, or organization.'};
      }
      if (form.vcardEmail.trim() && !isValidEmail(form.vcardEmail)) {
        return {payload: '', error: 'Enter a valid contact email address.'};
      }
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escapeVCard(last)};${escapeVCard(first)};;;`,
        `FN:${escapeVCard(`${first} ${last}`.trim() || form.vcardOrg.trim())}`,
      ];
      if (form.vcardOrg.trim()) lines.push(`ORG:${escapeVCard(form.vcardOrg.trim())}`);
      if (form.vcardTitle.trim()) lines.push(`TITLE:${escapeVCard(form.vcardTitle.trim())}`);
      if (form.vcardPhone.trim()) lines.push(`TEL;TYPE=CELL:${form.vcardPhone.trim()}`);
      if (form.vcardEmail.trim()) lines.push(`EMAIL:${form.vcardEmail.trim()}`);
      if (form.vcardWebsite.trim()) lines.push(`URL:${normalizeUrl(form.vcardWebsite)}`);
      if (form.vcardAddress.trim()) lines.push(`ADR:;;${escapeVCard(form.vcardAddress.trim())};;;;`);
      lines.push('END:VCARD');
      return {payload: lines.join('\n'), error: null};
    }

    case 'location': {
      if (form.locationMode === 'coords') {
        const lat = Number(form.locationLat);
        const lng = Number(form.locationLng);
        if (
          form.locationLat.trim() === '' ||
          form.locationLng.trim() === '' ||
          Number.isNaN(lat) ||
          Number.isNaN(lng) ||
          lat < -90 ||
          lat > 90 ||
          lng < -180 ||
          lng > 180
        ) {
          return {payload: '', error: 'Enter valid latitude (-90 to 90) and longitude (-180 to 180).'};
        }
        return {payload: `https://maps.google.com/?q=${lat},${lng}`, error: null};
      }
      if (!form.locationUrl.trim()) {
        return {payload: '', error: 'Enter a Google Maps URL or switch to coordinates.'};
      }
      if (!isValidUrl(form.locationUrl)) {
        return {payload: '', error: 'Enter a valid maps link starting with https://.'};
      }
      return {payload: normalizeUrl(form.locationUrl), error: null};
    }

    case 'youtube': {
      const value = form.youtubeUrl.trim();
      if (!value) return {payload: '', error: 'Enter a YouTube channel, handle (@name), or video URL.'};
      if (value.startsWith('@')) {
        return {payload: `https://www.youtube.com/${value}`, error: null};
      }
      if (!isValidUrl(value)) return {payload: '', error: 'Enter a valid YouTube URL or @handle.'};
      return {payload: normalizeUrl(value), error: null};
    }

    case 'instagram': {
      const value = form.instagramHandle.trim();
      if (!value) return {payload: '', error: 'Enter an Instagram username or profile URL.'};
      if (/^https?:\/\//i.test(value) || value.includes('instagram.com')) {
        if (!isValidUrl(value)) return {payload: '', error: 'Enter a valid Instagram URL.'};
        return {payload: normalizeUrl(value), error: null};
      }
      const handle = value.replace(/^@/, '').replace(/[^a-zA-Z0-9._]/g, '');
      if (!handle) return {payload: '', error: 'Enter a valid Instagram username.'};
      return {payload: `https://instagram.com/${handle}`, error: null};
    }

    case 'facebook': {
      const value = form.facebookUrl.trim();
      if (!value) return {payload: '', error: 'Enter a Facebook page username or URL.'};
      if (/^https?:\/\//i.test(value) || value.includes('facebook.com')) {
        if (!isValidUrl(value)) return {payload: '', error: 'Enter a valid Facebook URL.'};
        return {payload: normalizeUrl(value), error: null};
      }
      return {payload: `https://facebook.com/${value.replace(/^@/, '')}`, error: null};
    }

    case 'linkedin': {
      const value = form.linkedinUrl.trim();
      if (!value) return {payload: '', error: 'Enter a LinkedIn profile or company URL.'};
      if (!isValidUrl(value)) return {payload: '', error: 'Enter a valid LinkedIn URL such as linkedin.com/in/name.'};
      return {payload: normalizeUrl(value), error: null};
    }

    case 'twitter': {
      const value = form.twitterHandle.trim();
      if (!value) return {payload: '', error: 'Enter an X / Twitter handle or URL.'};
      if (/^https?:\/\//i.test(value) || value.includes('x.com') || value.includes('twitter.com')) {
        if (!isValidUrl(value)) return {payload: '', error: 'Enter a valid X / Twitter URL.'};
        return {payload: normalizeUrl(value), error: null};
      }
      const handle = value.replace(/^@/, '').replace(/[^a-zA-Z0-9_]/g, '');
      if (!handle) return {payload: '', error: 'Enter a valid X / Twitter username.'};
      return {payload: `https://x.com/${handle}`, error: null};
    }

    case 'event': {
      const title = form.eventTitle.trim();
      if (!title) return {payload: '', error: 'Enter an event title.'};
      const start = toICSDate(form.eventStart);
      if (!start) return {payload: '', error: 'Choose a valid event start date and time.'};
      const end = toICSDate(form.eventEnd) || start;
      const lines = [
        'BEGIN:VEVENT',
        `SUMMARY:${escapeVCard(title)}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
      ];
      if (form.eventLocation.trim()) lines.push(`LOCATION:${escapeVCard(form.eventLocation.trim())}`);
      if (form.eventDescription.trim()) lines.push(`DESCRIPTION:${escapeVCard(form.eventDescription.trim())}`);
      lines.push('END:VEVENT');
      return {payload: lines.join('\n'), error: null};
    }

    default:
      return {payload: '', error: 'Select a valid QR code type.'};
  }
}
