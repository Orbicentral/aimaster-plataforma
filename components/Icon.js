import {
  House, PlayCircle, Books, UserCircle, LockSimple, DownloadSimple, Check, Clock, CalendarBlank, VideoCamera,
  FileText, PuzzlePiece, MagnifyingGlass, ArrowRight, ChatCircleText, UploadSimple, Certificate, Target, Stack,
  Code, RocketLaunch, Bell, EnvelopeSimple, Key, PencilSimpleLine, ListBullets, ShieldCheck, Layout, Eye,
  LinkSimple, Quotes, SpeakerHigh, CornersOut, ClosedCaptioning, Star, Notebook, WhatsappLogo, Lightbulb, UsersThree, Trash, Copy, ShareNetwork, X,
  Briefcase, User, Hourglass, Handshake, Plus, CurrencyDollar,
} from '@phosphor-icons/react/dist/ssr';

const MAP = {
  home: House, play: PlayCircle, library: Books, user: UserCircle, lock: LockSimple, download: DownloadSimple,
  check: Check, clock: Clock, calendar: CalendarBlank, video: VideoCamera, file: FileText, puzzle: PuzzlePiece,
  search: MagnifyingGlass, arrow: ArrowRight, chat: ChatCircleText, upload: UploadSimple,
  award: Certificate, target: Target, layers: Stack, code: Code, rocket: RocketLaunch, bell: Bell, mail: EnvelopeSimple,
  key: Key, pen: PencilSimpleLine, list: ListBullets, shield: ShieldCheck, grid: Layout, eye: Eye, link: LinkSimple,
  quote: Quotes, volume: SpeakerHigh, max: CornersOut, cc: ClosedCaptioning, star: Star, notebook: Notebook,
  whatsapp: WhatsappLogo, idea: Lightbulb, users: UsersThree, trash: Trash, copy: Copy,
  briefcase: Briefcase, person: User, hourglass: Hourglass, share: ShareNetwork, x: X,
  handshake: Handshake, plus: Plus, pix: CurrencyDollar, gift: Handshake,
};

export default function Icon({ name, size = 18, color = 'currentColor', stroke = 1.6, style, label }) {
  const C = MAP[name] || FileText;
  const weight = stroke >= 2 ? 'bold' : size >= 20 ? 'light' : 'regular';
  return (
    <C size={size} color={color} weight={weight} style={{ flexShrink: 0, ...style }}
      aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label} />
  );
}
