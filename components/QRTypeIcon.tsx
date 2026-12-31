import {
  AtSign,
  Calendar,
  Camera,
  Contact,
  FileText,
  Globe,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  PlayCircle,
  Share2,
  Wifi,
} from 'lucide-react';
import type {QRTypeId} from '../utils/qrTypes';

interface QRTypeIconProps {
  type: QRTypeId;
  className?: string;
}

export function QRTypeIcon({type, className = 'h-4 w-4'}: QRTypeIconProps) {
  switch (type) {
    case 'url':
      return <Link2 className={className} aria-hidden="true" />;
    case 'text':
      return <FileText className={className} aria-hidden="true" />;
    case 'wifi':
      return <Wifi className={className} aria-hidden="true" />;
    case 'email':
      return <Mail className={className} aria-hidden="true" />;
    case 'phone':
      return <Phone className={className} aria-hidden="true" />;
    case 'sms':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'vcard':
      return <Contact className={className} aria-hidden="true" />;
    case 'location':
      return <MapPin className={className} aria-hidden="true" />;
    case 'youtube':
      return <PlayCircle className={className} aria-hidden="true" />;
    case 'instagram':
      return <Camera className={className} aria-hidden="true" />;
    case 'facebook':
      return <Globe className={className} aria-hidden="true" />;
    case 'linkedin':
      return <Share2 className={className} aria-hidden="true" />;
    case 'twitter':
      return <AtSign className={className} aria-hidden="true" />;
    case 'event':
      return <Calendar className={className} aria-hidden="true" />;
    default:
      return <Link2 className={className} aria-hidden="true" />;
  }
}
