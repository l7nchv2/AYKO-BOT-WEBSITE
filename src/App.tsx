import { useEffect, useMemo, useState, type ChangeEvent, type Dispatch, type PointerEvent as ReactPointerEvent, type SetStateAction } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Ban,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Command,
  Clock3,
  Gauge,
  Hash,
  Headphones,
  Home,
  Image,
  LayoutDashboard,
  ListMusic,
  Menu,
  MessageSquare,
  Mic2,
  Music2,
  Palette,
  Pencil,
  Play,
  Radio,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  Volume2,
  X,
  Zap,
  ScrollText,
} from 'lucide-react';
import { getSupabaseClient } from './lib/supabase/client';
import type { Session } from '@supabase/supabase-js';
import {
  getGuildSettings,
  saveGuildSettings,
} from './lib/supabase/guildSettings';

const logoPath = '/Neon_Purple_AYKO_BOT_Emblem.png';
const heroArtworkPath = '/Gemini_Generated_Image_qrs7lnqrs7lnqrs7.jpg';

type Icon = typeof BrainCircuit;
type CommandItem = { name: string; description: string; category: string; usage: string; icon: Icon };
type LogKey = 'messageDelete' | 'messageEdit' | 'memberJoin' | 'memberLeave' | 'voice' | 'roleUpdate' | 'channelUpdate' | 'ban';
type LogOptions = Record<LogKey, boolean>;

const featureCards: Array<{ eyebrow: string; title: string; description: string; icon: Icon; tone: string }> = [
  { eyebrow: '01 / INTELLIGENCE', title: 'AI Assistant', description: 'A context-aware co-pilot for your community, tuned for quick answers and real conversation.', icon: BrainCircuit, tone: 'violet' },
  { eyebrow: '02 / AUDIO', title: 'Music System', description: 'High-fidelity playback, smart queues and effortless control across every voice channel.', icon: Music2, tone: 'pink' },
  { eyebrow: '03 / PRESENCE', title: 'Voice Follow', description: 'Keep the energy moving. AYKO follows your crew with smooth, reliable voice tools.', icon: Mic2, tone: 'blue' },
  { eyebrow: '04 / REACTION', title: 'Soundboard', description: 'Turn every moment into a highlight with a curated soundboard built for instant reactions.', icon: Radio, tone: 'amber' },
];

const commandItems: CommandItem[] = [
  { name: '/ask', description: 'Ask AYKO anything and get an instant, helpful answer.', category: 'AI', usage: '/ask how do I set up a channel?', icon: BrainCircuit },
  { name: '/play', description: 'Play a track, playlist or live stream in your voice channel.', category: 'MUSIC', usage: '/play midnight city', icon: Play },
  { name: '/queue', description: 'See the current queue and what is coming up next.', category: 'MUSIC', usage: '/queue', icon: ListMusic },
  { name: '/follow', description: 'Let AYKO follow you through your voice sessions.', category: 'VOICE', usage: '/follow', icon: Mic2 },
  { name: '/soundboard', description: 'Open your server soundboard and fire off a reaction.', category: 'FUN', usage: '/soundboard', icon: Volume2 },
  { name: '/summon', description: 'Bring AYKO into your current voice channel.', category: 'VOICE', usage: '/summon', icon: Headphones },
];

const faqs = [
  { question: 'Is AYKO BOT free to use?', answer: 'Yes. AYKO is built with a generous free experience for communities of every size. Optional upgrades unlock deeper controls and premium audio quality.' },
  { question: 'How do I add AYKO to my server?', answer: 'Choose â€œAdd to Discordâ€ and select the server where you have permission to manage apps. AYKO will be ready in seconds.' },
  { question: 'Does AYKO support multiple voice channels?', answer: 'Absolutely. AYKO can manage separate queues and voice sessions across your server without getting in the way.' },
  { question: 'Can I customize the command prefix?', answer: 'Yes. Open the dashboard, select your server, and adjust command preferences from the Settings area.' },
];

const dashboardNav = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'AI Assistant', icon: BrainCircuit },
  { label: 'Music System', icon: Music2 },
  { label: 'Voice Tools', icon: Mic2 },
  { label: 'Welcome', icon: Sparkles },
  { label: 'Logs', icon: ScrollText },
  { label: 'Tickets', icon: MessageSquare },
  { label: 'Create Your Room', icon: Headphones },
];

const logSettingItems: Array<{ key: LogKey; label: string; description: string; icon: Icon }> = [
  { key: 'messageDelete', label: 'Message Delete Logs', description: 'Track messages removed from your server.', icon: Trash2 },
  { key: 'messageEdit', label: 'Message Edit Logs', description: 'Track edited messages and their changes.', icon: Pencil },
  { key: 'memberJoin', label: 'Member Join Logs', description: 'Know when someone new arrives.', icon: UserPlus },
  { key: 'memberLeave', label: 'Member Leave Logs', description: 'Keep a record of members leaving.', icon: UserMinus },
  { key: 'voice', label: 'Voice Channel Logs', description: 'Track joins, leaves and moves.', icon: Headphones },
  { key: 'roleUpdate', label: 'Role Update Logs', description: 'Track role changes across the server.', icon: ShieldCheck },
  { key: 'channelUpdate', label: 'Channel Update Logs', description: 'Track channel creates and changes.', icon: Hash },
  { key: 'ban', label: 'Ban / Unban Logs', description: 'Keep moderation actions visible.', icon: Ban },
];

function BrandMark({ compact = false }: { compact?: boolean }) {
  return <a className={`brand-mark ${compact ? 'brand-mark-compact' : ''}`} href="index.html" aria-label="AYKO BOT home"><span className="brand-mark-image"><img src={logoPath} alt="AYKO BOT emblem" /></span>{!compact && <span className="brand-wordmark"><strong>AYKO</strong><span>BOT</span></span>}</a>;
}

function GlowOrb({ className }: { className: string }) {
  return <span aria-hidden="true" className={`glow-orb ${className}`} />;
}


function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    const handleScroll = (): void => setScrolled(window.scrollY > 18);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleDiscordLogin = async (): Promise<void> => {
    try {
      setLoginLoading(true);

      const { error } = await getSupabaseClient().auth.signInWithOAuth({
        provider: 'discord',
        options: {
          redirectTo: `${window.location.origin}/dashboard.html`,
          scopes: 'identify guilds',
        },
      });

      if (error) throw error;
    } catch (error) {
      console.error('Discord login error:', error);
      alert('Unable to connect to Discord. Please try again.');
      setLoginLoading(false);
    }
  };

  return (
    <header className={`site-header ${scrolled ? 'site-header-scrolled' : ''}`}>
      <div className="container nav-inner">
        <BrandMark />

        <button
          className="mobile-menu-button"
          type="button"
          onClick={() => setOpen((value: boolean) => !value)}
          aria-expanded={open}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={`site-nav ${open ? 'site-nav-open' : ''}`} aria-label="Main navigation">
          <a href="index.html" onClick={() => setOpen(false)}>Home</a>
          <a href="#features" onClick={() => setOpen(false)}>Features</a>
          <a href="#commands" onClick={() => setOpen(false)}>Commands</a>
          <a href="dashboard.html" onClick={() => setOpen(false)}>Dashboard</a>
          <a href="#faq" onClick={() => setOpen(false)}>Support</a>
        </nav>

        <button
          className="nav-cta"
          type="button"
          onClick={handleDiscordLogin}
          disabled={loginLoading}
        >
          {loginLoading ? 'Connecting...' : 'Login with Discord'}
          <ArrowUpRight size={15} />
        </button>
      </div>
    </header>
  );
}

function Hero() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>): void => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setParallax({ x: (event.clientX - bounds.left - bounds.width / 2) / 28, y: (event.clientY - bounds.top - bounds.height / 2) / 34 });
  };

  return <section className="hero-section"><GlowOrb className="orb-one" /><GlowOrb className="orb-two" /><div className="container hero-grid"><div className="hero-copy reveal-up"><div className="status-pill"><span className="status-dot" /> Online across 12,840+ servers</div><h1>Make your server <span>unmissable.</span></h1><p className="hero-description">AYKO is the all-in-one Discord companion for communities that want sharper conversations, louder moments, and zero friction.</p><div className="hero-actions"><a className="button button-primary" href="#invite">Add to Discord <ArrowUpRight size={17} /></a><a className="button button-ghost" href="#features">Explore features <ChevronRight size={17} /></a></div><div className="hero-proof"><div className="avatar-stack"><span>J</span><span>M</span><span>R</span><span>+</span></div><span>Trusted by communities that<br /><strong>move the conversation forward.</strong></span></div></div><div className="hero-visual reveal-up reveal-delay" onPointerMove={handlePointerMove} onPointerLeave={() => setParallax({ x: 0, y: 0 })}><div className="hero-energy-core" /><div className="hero-particle-field" aria-hidden="true">{Array.from({ length: 8 }, (_, index: number) => <span key={index} />)}</div><div className="hero-visual-ring ring-back" /><div className="hero-visual-ring ring-front" /><div className="hero-image-parallax" style={{ transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)` }}><div className="hero-image-wrap"><img src={heroArtworkPath} alt="AYKO BOT mascot surrounded by electric purple energy" /><span className="hero-light-sweep" /></div></div><div className="hero-ai-badge"><Sparkles size={13} /><span><b>AI CO-PILOT</b><small>Ready for your community</small></span></div><div className="hero-float-card float-status"><span className="mini-icon"><Activity size={14} /></span><span><b>AYKO is active</b><small>Listening in general</small></span><span className="live-dot" /></div><div className="hero-float-card float-command"><Command size={16} /><span>/play <b>after dark</b></span><span className="float-arrow"><ArrowUpRight size={13} /></span></div><span className="visual-caption">AYKO / AI CO-PILOT</span></div></div><div className="hero-bottom-line container"><span>AYKO BOT / ALWAYS ON</span><span className="line" /><span>EXPLORE THE SYSTEMS <ChevronDown size={14} /></span></div></section>;
}

function Features() {
  return <section className="section features-section" id="features"><div className="container"><div className="section-heading split-heading"><div><p className="eyebrow">WHY AYKO</p><h2>More than a bot.<br /><em>Your serverâ€™s edge.</em></h2></div><p className="section-intro">Everything your community needs to sound, feel, and run better â€” wrapped in one intelligent layer.</p></div><div className="feature-grid">{featureCards.map((feature, index: number) => { const FeatureIcon = feature.icon; return <article className={`feature-card feature-${feature.tone}`} key={feature.title}><div className="card-topline"><span>{feature.eyebrow}</span><span>0{index + 1}</span></div><div className="feature-icon"><FeatureIcon size={22} /></div><h3>{feature.title}</h3><p>{feature.description}</p><a href="#commands">Discover <ArrowUpRight size={15} /></a></article>; })}</div></div></section>;
}

function Commands() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('ALL');
  const filters = ['ALL', 'AI', 'MUSIC', 'VOICE', 'FUN'];
  const visibleCommands = useMemo(() => commandItems.filter((item: CommandItem) => (filter === 'ALL' || item.category === filter) && `${item.name} ${item.description}`.toLowerCase().includes(query.toLowerCase())), [filter, query]);

  return <section className="section commands-section" id="commands"><div className="container"><div className="section-heading split-heading"><div><p className="eyebrow">THE COMMAND DECK</p><h2>Power at your<br /><em>fingertips.</em></h2></div><p className="section-intro">Simple to learn. Satisfying to use. Explore the commands that keep your server in motion.</p></div><div className="command-toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)} placeholder="Search commands..." aria-label="Search commands" /></div><div className="filter-list">{filters.map((item: string) => <button className={filter === item ? 'filter-active' : ''} type="button" key={item} onClick={() => setFilter(item)}>{item}</button>)}</div></div><div className="command-grid">{visibleCommands.map((item: CommandItem) => { const CommandIcon = item.icon; return <article className="command-card" key={item.name}><div className="command-icon"><CommandIcon size={18} /></div><div className="command-card-body"><div className="command-title"><h3>{item.name}</h3><span>{item.category}</span></div><p>{item.description}</p><code>{item.usage}</code></div><ChevronRight size={17} className="command-arrow" /></article>; })}</div>{visibleCommands.length === 0 && <div className="empty-state">No commands match that search. Try a different term.</div>}<div className="commands-footer"><span><Terminal size={15} /> Showing {visibleCommands.length} of {commandItems.length} commands</span><a href="#invite">View full command list <ArrowUpRight size={15} /></a></div></div></section>;
}

function BotInfo() {
  return <section className="section info-section"><div className="container info-panel"><div className="info-art"><img src={logoPath} alt="AYKO BOT emblem" /><div className="info-art-glow" /></div><div className="info-content"><p className="eyebrow">ALWAYS IN YOUR CORNER</p><h2>Built to keep<br /><em>up with you.</em></h2><p>From the first hello to the last song of the night, AYKO handles the details so your people can stay in the moment.</p><div className="info-stats"><div><strong>99.99%</strong><span>uptime</span></div><div><strong>70ms</strong><span>avg. response</span></div><div><strong>24/7</strong><span>ready when you are</span></div></div><a className="text-link" href="dashboard.html">Open the dashboard <ArrowUpRight size={16} /></a></div><div className="info-grid-lines" /></div></section>;
}

function FAQ() {
  const [active, setActive] = useState(0);
  return <section className="section faq-section" id="faq"><div className="container faq-layout"><div><p className="eyebrow">QUESTIONS, ANSWERED</p><h2>Good to<br /><em>know.</em></h2><p className="faq-note">Still curious? Our support crew is always one message away.</p><a className="text-link" href="mailto:hello@aykobot.com">Talk to us <ArrowUpRight size={16} /></a></div><div className="faq-list">{faqs.map((faq, index: number) => <div className={`faq-item ${active === index ? 'faq-open' : ''}`} key={faq.question}><button type="button" onClick={() => setActive(active === index ? -1 : index)}><span>{faq.question}</span><ChevronDown size={18} /></button><div className="faq-answer"><p>{faq.answer}</p></div></div>)}</div></div></section>;
}

function Footer() {
  return <footer className="site-footer"><div className="container footer-top"><BrandMark /><p>Built for better communities.<br />Powered by AYKO.</p><div className="footer-links"><a href="#features">Features</a><a href="#commands">Commands</a><a href="dashboard.html">Dashboard</a><a href="#faq">FAQ</a></div><a className="footer-invite" href="#invite">Add AYKO <ArrowUpRight size={15} /></a></div><div className="container footer-bottom"><span>Â© 2025 AYKO BOT. ALL SYSTEMS NOMINAL.</span><span>MADE FOR THE NIGHT SHIFT <span className="footer-spark">âœ¦</span></span></div></footer>;
}

function HomePage() {
  return <div className="app-shell"><Navbar /><main><Hero /><Features /><Commands /><BotInfo /><FAQ /><section className="invite-strip" id="invite"><div className="container invite-inner"><div><p className="eyebrow">READY WHEN YOU ARE</p><h2>Give your server<br /><em>an unfair advantage.</em></h2></div><a className="button button-primary" href="#invite">Add AYKO to Discord <ArrowUpRight size={17} /></a></div></section></main><Footer /></div>;
}

function SettingsToggle({ label, description, checked, onChange, icon: ToggleIcon }: { label: string; description: string; checked: boolean; onChange: (checked: boolean) => void; icon?: Icon }) {
  return <div className="settings-toggle-row"><div className="settings-toggle-copy">{ToggleIcon && <span className="settings-toggle-icon"><ToggleIcon size={17} /></span>}<span><strong>{label}</strong><small>{description}</small></span></div><button className={`toggle ${checked ? 'toggle-on' : ''}`} type="button" onClick={() => onChange(!checked)} aria-pressed={checked} aria-label={`${label}: ${checked ? 'enabled' : 'disabled'}`}><span /></button></div>;
}

function SettingsHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="settings-page-header"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{description}</p></div><span className="settings-connection"><span /> UI PREVIEW MODE</span></div>;
}

function SettingField({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="settings-field"><span className="settings-field-label">{label}{hint && <small>{hint}</small>}</span>{children}</label>;
}

function WelcomeSettings({
  selectedGuild,
}: {
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  const [enabled, setEnabled] = useState(true);
  const [welcomeMessage, setWelcomeMessage] = useState('Welcome {user} to {server}. You are member #{memberCount}.');
  const [channel, setChannel] = useState('welcome');
  const [embedTitle, setEmbedTitle] = useState('A new legend has arrived');
  const [embedDescription, setEmbedDescription] = useState('Say hello to {user} and make them feel at home.');
  const [embedColor, setEmbedColor] = useState('#a855f7');
  const [thumbnail, setThumbnail] = useState('');
  const [image, setImage] = useState('');
  const [welcomeImageEnabled, setWelcomeImageEnabled] = useState(true);
  const [notice, setNotice] = useState('');
  
  useEffect(() => {
  if (!selectedGuild) return;

  let cancelled = false;

  const loadSettings = async () => {
    try {
      setNotice('Loading settings...');

      const data = await getGuildSettings(selectedGuild.id);

      if (cancelled) return;

      const settings = data?.settings?.welcome;
      if (!settings) {
        setNotice('');
        return;
      }

      setEnabled(settings.enabled ?? true);
      setWelcomeMessage(settings.welcomeMessage ?? 'Welcome {user} to {server}. You are member #{memberCount}.');
      setChannel(settings.channel ?? 'welcome');
      setEmbedTitle(settings.embedTitle ?? 'A new legend has arrived');
      setEmbedDescription(settings.embedDescription ?? 'Say hello to {user} and make them feel at home.');
      setEmbedColor(settings.embedColor ?? '#a855f7');
      setThumbnail(settings.thumbnail ?? '');
      setImage(settings.image ?? '');
      setWelcomeImageEnabled(settings.welcomeImageEnabled ?? true);

      setNotice('Settings loaded successfully.');
    } catch (error) {
      console.error('Welcome settings load error:', error);
      if (!cancelled) setNotice('Could not load settings.');
    }
  };

  loadSettings();

  return () => {
    cancelled = true;
  };
}, [selectedGuild?.id]);
  const previewMessage = welcomeMessage.replace(/\{user\}/g, 'Alex').replace(/\{server\}/g, 'Night Shift').replace(/\{memberCount\}/g, '2,848');
  const previewDescription = embedDescription.replace(/\{user\}/g, 'Alex').replace(/\{server\}/g, 'Night Shift').replace(/\{memberCount\}/g, '2,848');

  const handleSave = async (): Promise<void> => {
  if (!selectedGuild) {
    setNotice('Please select a Discord server first.');
    return;
  }

  try {
    setNotice('Saving settings...');

    await saveGuildSettings(
      selectedGuild.id,
      selectedGuild.name,
      {
        welcome: {
          enabled,
          welcomeMessage,
          channel,
          embedTitle,
          embedDescription,
          embedColor,
          thumbnail,
          image,
          welcomeImageEnabled,
        },
      }
    );

    setNotice('Welcome settings saved successfully!');
  } catch (error) {
    console.error('Welcome settings save error:', error);
    setNotice(
      error instanceof Error ? error.message : 'Could not save settings.'
    );
  }
};
  const handleReset = (): void => { setEnabled(true); setWelcomeMessage('Welcome {user} to {server}. You are member #{memberCount}.'); setChannel('welcome'); setEmbedTitle('A new legend has arrived'); setEmbedDescription('Say hello to {user} and make them feel at home.'); setEmbedColor('#a855f7'); setThumbnail(''); setImage(''); setWelcomeImageEnabled(true); setNotice('Welcome settings reset to the preview defaults.'); };

  return <div className="settings-page"><SettingsHeader eyebrow="WELCOME AUTOMATION" title="Welcome system" description="Shape the first impression every new member gets when they step into your server." /><div className="settings-layout"><div className="settings-main-column"><section className="dashboard-card settings-card"><div className="settings-card-heading"><div><p className="eyebrow">AUTOMATION</p><h3>Welcome messages</h3></div><span className={`settings-status ${enabled ? 'settings-status-on' : ''}`}>{enabled ? 'ENABLED' : 'DISABLED'}</span></div><SettingsToggle label="Enable welcome messages" description="Send a personalized message when a member joins." checked={enabled} onChange={setEnabled} icon={Send} /><div className="settings-divider" /><SettingField label="Message template" hint="Variables are supported"><textarea value={welcomeMessage} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setWelcomeMessage(event.target.value)} rows={3} /><span className="field-helper"><code>{'{user}'}</code> <code>{'{server}'}</code> <code>{'{memberCount}'}</code></span></SettingField><SettingField label="Welcome channel"><div className="select-wrap"><Hash size={16} /><select value={channel} onChange={(event: ChangeEvent<HTMLSelectElement>) => setChannel(event.target.value)}><option value="welcome"># welcome</option><option value="general"># general</option><option value="community"># community</option></select><ChevronDown size={15} /></div></SettingField></section><section className="dashboard-card settings-card"><div className="settings-card-heading"><div><p className="eyebrow">EMBED DESIGN</p><h3>Make it feel like AYKO</h3></div><Palette size={19} className="settings-heading-icon" /></div><div className="settings-form-grid"><SettingField label="Embed title"><input value={embedTitle} onChange={(event: ChangeEvent<HTMLInputElement>) => setEmbedTitle(event.target.value)} /></SettingField><SettingField label="Accent color"><div className="color-field"><input type="color" value={embedColor} onChange={(event: ChangeEvent<HTMLInputElement>) => setEmbedColor(event.target.value)} /><input value={embedColor} onChange={(event: ChangeEvent<HTMLInputElement>) => setEmbedColor(event.target.value)} /></div></SettingField></div><SettingField label="Embed description"><textarea value={embedDescription} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setEmbedDescription(event.target.value)} rows={3} /></SettingField><div className="settings-form-grid"><SettingField label="Thumbnail URL" hint="Optional"><div className="input-with-icon"><Image size={16} /><input value={thumbnail} onChange={(event: ChangeEvent<HTMLInputElement>) => setThumbnail(event.target.value)} placeholder="Paste a future image URL" /></div></SettingField><SettingField label="Image URL" hint="Optional"><div className="input-with-icon"><Image size={16} /><input value={image} onChange={(event: ChangeEvent<HTMLInputElement>) => setImage(event.target.value)} placeholder="Paste a future image URL" /></div></SettingField></div><SettingsToggle label="Enable welcome images" description="Show the server welcome artwork in the message." checked={welcomeImageEnabled} onChange={setWelcomeImageEnabled} icon={Image} /></section><SettingsActions notice={notice} onSave={handleSave} onReset={handleReset} /></div><aside className="settings-preview-column"><div className="preview-label"><span>LIVE PREVIEW</span><span><span className="preview-live-dot" /> NOT CONNECTED</span></div><section className="dashboard-card welcome-preview"><div className="preview-discord-bar"><span className="server-avatar">N</span><span>Night Shift</span><span className="preview-channel"><Hash size={13} /> {channel}</span></div><div className="preview-message"><div className="preview-avatar"><img src={logoPath} alt="AYKO BOT" /></div><div className="preview-message-body"><div><strong>AYKO BOT</strong><span className="preview-bot-tag">BOT</span><small>Today at 8:42 PM</small></div><div className="preview-embed" style={{ borderLeftColor: embedColor }}><h4>{embedTitle || 'A new legend has arrived'}</h4><p>{previewDescription || 'Say hello to Alex and make them feel at home.'}</p>{welcomeImageEnabled && <div className="preview-image-placeholder">{image ? <img src={image} alt="Welcome preview" /> : <span><Image size={22} /> Welcome artwork</span>}</div>}<div className="preview-member-line"><span className="preview-mini-avatar">A</span><span>{previewMessage}</span></div></div></div></div></section><div className="preview-variable-note"><Sparkles size={15} /><span>Previewing with <strong>Alex</strong> in <strong>Night Shift</strong></span></div></aside></div></div>;
}

function SettingsActions({ notice, onSave, onReset }: { notice: string; onSave: () => void; onReset?: () => void }) {
  return <div className="settings-actions"><div>{notice && <span className="settings-notice"><Check size={14} /> {notice}</span>}</div><div>{onReset && <button className="settings-reset-button" type="button" onClick={onReset}><RotateCcw size={15} /> Reset settings</button>}<button className="button button-primary settings-save-button" type="button" onClick={onSave}><Save size={15} /> Save changes</button></div></div>;
}

function LogsSettings({
  selectedGuild,
}: {
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  const [loggingEnabled, setLoggingEnabled] = useState(true);
  const [logChannel, setLogChannel] = useState('mod-logs');
  const [logOptions, setLogOptions] = useState<LogOptions>({ messageDelete: true, messageEdit: true, memberJoin: true, memberLeave: true, voice: false, roleUpdate: true, channelUpdate: false, ban: true });
  const [notice, setNotice] = useState('');
  const updateLogOption = (key: LogKey, checked: boolean): void => setLogOptions((options: LogOptions) => ({ ...options, [key]: checked }));

  useEffect(() => {
    let cancelled = false;

    const loadSettings = async (): Promise<void> => {
      if (!selectedGuild) {
        setNotice('');
        return;
      }

      try {
        setNotice('Loading settings...');

        const data = await getGuildSettings(selectedGuild.id);
        if (cancelled) return;

        const settings = data?.settings?.logs;

        if (!settings) {
          setLoggingEnabled(true);
          setLogChannel('mod-logs');
          setLogOptions({
            messageDelete: true,
            messageEdit: true,
            memberJoin: true,
            memberLeave: true,
            voice: false,
            roleUpdate: true,
            channelUpdate: false,
            ban: true,
          });
          setNotice('');
          return;
        }

        setLoggingEnabled(settings.loggingEnabled ?? true);
        setLogChannel(settings.logChannel ?? 'mod-logs');
        setLogOptions({
          messageDelete: settings.logOptions?.messageDelete ?? true,
          messageEdit: settings.logOptions?.messageEdit ?? true,
          memberJoin: settings.logOptions?.memberJoin ?? true,
          memberLeave: settings.logOptions?.memberLeave ?? true,
          voice: settings.logOptions?.voice ?? false,
          roleUpdate: settings.logOptions?.roleUpdate ?? true,
          channelUpdate: settings.logOptions?.channelUpdate ?? false,
          ban: settings.logOptions?.ban ?? true,
        });

        setNotice('');
      } catch (error) {
        if (!cancelled) {
          setNotice(
            error instanceof Error ? error.message : 'Unable to load log settings.'
          );
        }
      }
    };

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, [selectedGuild?.id]);

  
const handleSave = async (): Promise<void> => {
  if (!selectedGuild) {
    setNotice('Please select a server first.');
    return;
  }

  try {
    setNotice('Saving settings...');

    await saveGuildSettings(selectedGuild.id, selectedGuild.name, {
      logs: {
        loggingEnabled,
        logChannel,
        logOptions,
      },
    });

    setNotice('Log settings saved successfully!');
  } catch (error) {
    setNotice(
      error instanceof Error ? error.message : 'Unable to save log settings.'
    );
  }
};


  return <div className="settings-page"><SettingsHeader eyebrow="SERVER AUDIT TRAIL" title="Logs system" description="Choose what AYKO should surface so your team always has the context behind every change." /><div className="settings-layout logs-layout"><div className="settings-main-column"><section className="dashboard-card settings-card"><div className="settings-card-heading"><div><p className="eyebrow">AUDIT TRAIL</p><h3>Server logging</h3></div><span className={`settings-status ${loggingEnabled ? 'settings-status-on' : ''}`}>{loggingEnabled ? 'ENABLED' : 'DISABLED'}</span></div><SettingsToggle label="Enable server logging" description="Send selected events to one dedicated channel." checked={loggingEnabled} onChange={setLoggingEnabled} icon={ScrollText} /><div className="settings-divider" /><SettingField label="Log channel"><div className="select-wrap"><Hash size={16} /><select value={logChannel} onChange={(event: ChangeEvent<HTMLSelectElement>) => setLogChannel(event.target.value)}><option value="mod-logs"># mod-logs</option><option value="audit-log"># audit-log</option><option value="staff-room"># staff-room</option></select><ChevronDown size={15} /></div></SettingField></section><section className="dashboard-card settings-card"><div className="settings-card-heading"><div><p className="eyebrow">EVENT FILTERS</p><h3>What should AYKO watch?</h3></div><ShieldAlert size={19} className="settings-heading-icon" /></div><div className="log-settings-grid">{logSettingItems.map((item) => <SettingsToggle key={item.key} label={item.label} description={item.description} checked={logOptions[item.key]} onChange={(checked: boolean) => updateLogOption(item.key, checked)} icon={item.icon} />)}</div></section><div className="settings-actions"><div>{notice && <span className="settings-notice"><Check size={14} /> {notice}</span>}</div><button className="button button-primary settings-save-button" type="button" onClick={handleSave}><Save size={15} /> Save changes</button></div></div><aside className="settings-preview-column"><div className="preview-label"><span>ACTIVITY PREVIEW</span><span>{logChannel}</span></div><section className="dashboard-card activity-log-preview"><div className="activity-log-header"><div><p className="eyebrow">RECENT EVENTS</p><h3>Server activity</h3></div><span className="preview-live-label"><span /> LIVE PREVIEW</span></div><div className="activity-log-list"><ActivityLogRow icon={UserPlus} iconClass="log-green" event="Member joined" user="Alex joined Night Shift" date="Today" time="8:42 PM" /><ActivityLogRow icon={Pencil} iconClass="log-purple" event="Message edited" user="Mira edited a message in #general" date="Today" time="8:31 PM" /><ActivityLogRow icon={Headphones} iconClass="log-blue" event="Voice activity" user="Jordan joined #Lounge" date="Today" time="8:16 PM" /><ActivityLogRow icon={ShieldAlert} iconClass="log-red" event="Member banned" user="A moderation action was taken" date="Yesterday" time="11:08 PM" /></div><div className="activity-log-footer"><Clock3 size={14} /> Events appear here once Discord is connected.</div></section></aside></div></div>;
}

function ActivityLogRow({ icon: LogIcon, iconClass, event, user, date, time }: { icon: Icon; iconClass: string; event: string; user: string; date: string; time: string }) {
  return <div className="activity-log-row"><span className={`activity-log-icon ${iconClass}`}><LogIcon size={15} /></span><div><strong>{event}</strong><span>{user}</span></div><div className="activity-log-date"><span>{date}</span><small>{time}</small></div></div>;
}

function TicketsSettings({
  selectedGuild,
}: {
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  const [enabled, setEnabled] = useState(true);
  const [creationChannel, setCreationChannel] = useState('support');
  const [supportCategory, setSupportCategory] = useState('Support Tickets');
  const [staffRoles, setStaffRoles] = useState('Support Team + Moderators');
  const [panelTitle, setPanelTitle] = useState('Need a hand?');
  const [panelDescription, setPanelDescription] = useState('Open a private support thread and the AYKO crew will be with you shortly.');
  const [buttonText, setButtonText] = useState('Open a ticket');
  const [welcomeMessage, setWelcomeMessage] = useState('Thanks for reaching out. Tell us how we can help.');
  const [openTickets, setOpenTickets] = useState(true);
  const [closedTickets, setClosedTickets] = useState(true);
  const [transcript, setTranscript] = useState(true);
  const [notice, setNotice] = useState('');

useEffect(() => {
  let cancelled = false;

  const loadSettings = async (): Promise<void> => {
    if (!selectedGuild) {
      setNotice('');
      return;
    }

    try {
      setNotice('Loading settings...');

      const data = await getGuildSettings(selectedGuild.id);
      if (cancelled) return;

      const settings = data?.settings?.tickets;

      if (!settings) {
        setEnabled(true);
        setCreationChannel('support');
        setSupportCategory('Support Tickets');
        setStaffRoles('Support Team + Moderators');
        setPanelTitle('Need a hand?');
        setPanelDescription('Open a private support thread and the AYKO crew will be with you shortly.');
        setButtonText('Open a ticket');
        setWelcomeMessage('Thanks for reaching out. Tell us how we can help.');
        setOpenTickets(true);
        setClosedTickets(true);
        setTranscript(true);
        setNotice('');
        return;
      }

      setEnabled(settings.enabled ?? true);
      setCreationChannel(settings.creationChannel ?? 'support');
      setSupportCategory(settings.supportCategory ?? 'Support Tickets');
      setStaffRoles(settings.staffRoles ?? 'Support Team + Moderators');
      setPanelTitle(settings.panelTitle ?? 'Need a hand?');
      setPanelDescription(settings.panelDescription ?? 'Open a private support thread and the AYKO crew will be with you shortly.');
      setButtonText(settings.buttonText ?? 'Open a ticket');
      setWelcomeMessage(settings.welcomeMessage ?? 'Thanks for reaching out. Tell us how we can help.');
      setOpenTickets(settings.openTickets ?? true);
      setClosedTickets(settings.closedTickets ?? true);
      setTranscript(settings.transcript ?? true);

      setNotice('');
    } catch (error) {
      if (!cancelled) {
        setNotice(error instanceof Error ? error.message : 'Unable to load ticket settings.');
      }
    }
  };

  void loadSettings();

  return () => {
    cancelled = true;
  };
}, [selectedGuild?.id]);

  
const handleSave = async (): Promise<void> => {
  if (!selectedGuild) {
    setNotice('Please select a server first.');
    return;
  }

  try {
    setNotice('Saving settings...');

    await saveGuildSettings(selectedGuild.id, selectedGuild.name, {
      tickets: {
        enabled,
        creationChannel,
        supportCategory,
        staffRoles,
        panelTitle,
        panelDescription,
        buttonText,
        welcomeMessage,
        openTickets,
        closedTickets,
        transcript,
      },
    });

    setNotice('Ticket settings saved successfully!');
  } catch (error) {
    setNotice(
      error instanceof Error ? error.message : 'Unable to save ticket settings.'
    );
  }
};


  return <div className="settings-page"><SettingsHeader eyebrow="COMMUNITY SUPPORT" title="Tickets" description="Give members a clear path to help while keeping every support conversation organized." /><div className="ticket-layout"><div className="settings-main-column"><section className="dashboard-card settings-card ticket-builder-card"><div className="settings-card-heading"><div><p className="eyebrow">TICKET SYSTEM</p><h3>Support, with intention.</h3></div><span className={`settings-status ${enabled ? 'settings-status-on' : ''}`}>{enabled ? 'ENABLED' : 'DISABLED'}</span></div><SettingsToggle label="Enable ticket system" description="Let members create private support threads." checked={enabled} onChange={setEnabled} icon={MessageSquare} /><div className="settings-divider" /><div className="settings-form-grid"><SettingField label="Creation channel"><div className="select-wrap"><Hash size={16} /><select value={creationChannel} onChange={(event: ChangeEvent<HTMLSelectElement>) => setCreationChannel(event.target.value)}><option value="support"># support</option><option value="help-desk"># help-desk</option><option value="general"># general</option></select><ChevronDown size={15} /></div></SettingField><SettingField label="Support category"><div className="select-wrap"><MessageSquare size={16} /><select value={supportCategory} onChange={(event: ChangeEvent<HTMLSelectElement>) => setSupportCategory(event.target.value)}><option>Support Tickets</option><option>Member Help</option><option>Private Requests</option></select><ChevronDown size={15} /></div></SettingField></div><SettingField label="Staff roles"><div className="select-wrap"><ShieldCheck size={16} /><select value={staffRoles} onChange={(event: ChangeEvent<HTMLSelectElement>) => setStaffRoles(event.target.value)}><option>Support Team + Moderators</option><option>Support Team</option><option>Moderators</option></select><ChevronDown size={15} /></div></SettingField><div className="settings-form-grid"><SettingField label="Panel title"><input value={panelTitle} onChange={(event: ChangeEvent<HTMLInputElement>) => setPanelTitle(event.target.value)} /></SettingField><SettingField label="Button text"><input value={buttonText} onChange={(event: ChangeEvent<HTMLInputElement>) => setButtonText(event.target.value)} /></SettingField></div><SettingField label="Panel description"><textarea value={panelDescription} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setPanelDescription(event.target.value)} rows={3} /></SettingField><SettingField label="Ticket welcome message"><textarea value={welcomeMessage} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setWelcomeMessage(event.target.value)} rows={3} /></SettingField></section><section className="dashboard-card settings-card ticket-rules-card"><div className="settings-card-heading"><div><p className="eyebrow">TICKET LIFECYCLE</p><h3>Keep every handoff clear.</h3></div><CheckCircle2 size={19} className="settings-heading-icon" /></div><div className="ticket-rule-grid"><SettingsToggle label="Open ticket controls" description="Show close and staff controls inside tickets." checked={openTickets} onChange={setOpenTickets} icon={Send} /><SettingsToggle label="Closed ticket controls" description="Keep reopen and archive actions available." checked={closedTickets} onChange={setClosedTickets} icon={RotateCcw} /><SettingsToggle label="Ticket transcripts" description="Prepare a transcript when a ticket closes." checked={transcript} onChange={setTranscript} icon={ScrollText} /></div></section><SettingsActions notice={notice} onSave={handleSave} /></div><aside className="settings-preview-column"><div className="preview-label"><span>TICKET PANEL PREVIEW</span><span><span className="preview-live-dot" /> NOT CONNECTED</span></div><section className="dashboard-card ticket-preview"><div className="ticket-preview-top"><span className="ticket-preview-kicker"><MessageSquare size={13} /> {creationChannel}</span><span className="ticket-preview-dot" /></div><div className="ticket-preview-art"><span className="ticket-orbit ticket-orbit-one" /><span className="ticket-orbit ticket-orbit-two" /><span className="ticket-preview-icon"><MessageSquare size={22} /></span></div><h3>{panelTitle || 'Need a hand?'}</h3><p>{panelDescription || 'Open a private support thread and the AYKO crew will be with you shortly.'}</p><button className="ticket-action-button" type="button" onClick={() => setNotice('Ticket preview only until Discord is connected.')}><MessageSquare size={15} /> {buttonText || 'Open a ticket'}</button><div className="ticket-preview-footer"><span>{supportCategory}</span><span>{staffRoles}</span></div></section><div className="preview-variable-note"><Sparkles size={15} /><span>{transcript ? 'Transcript ready on close' : 'Transcripts disabled'} Â· {welcomeMessage || 'Welcome message ready'}</span></div></aside></div></div>;
}

function RoomSettings({
  selectedGuild,
}: {
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  const [enabled, setEnabled] = useState(true);
  const [creationChannel, setCreationChannel] = useState('Create a room');
  const [roomName, setRoomName] = useState('{user}â€™s room');
  const [maxUsers, setMaxUsers] = useState('8');
  const [canRename, setCanRename] = useState(true);
  const [canLock, setCanLock] = useState(true);
  const [canHide, setCanHide] = useState(false);
  const [ownerControls, setOwnerControls] = useState(true);
  const [notice, setNotice] = useState('');
  useEffect(() => {
  let cancelled = false;

  const loadSettings = async (): Promise<void> => {
    if (!selectedGuild) return;

    try {
      const data = await getGuildSettings(selectedGuild.id);
      if (cancelled) return;

      const settings = data?.settings?.room;
      if (!settings) return;

      setEnabled(settings.enabled ?? true);
      setCreationChannel(settings.creationChannel ?? 'Create a room');
      setRoomName(settings.roomName ?? '{user}â€™s room');
      setMaxUsers(settings.maxUsers ?? '8');
      setCanRename(settings.canRename ?? true);
      setCanLock(settings.canLock ?? true);
      setCanHide(settings.canHide ?? false);
      setOwnerControls(settings.ownerControls ?? true);
    } catch (error) {
      if (!cancelled) {
        setNotice(error instanceof Error ? error.message : 'Unable to load room settings.');
      }
    }
  };

  void loadSettings();

  return () => {
    cancelled = true;
  };
}, [selectedGuild?.id]);
  const handleSave = async (): Promise<void> => {
  if (!selectedGuild) {
    setNotice('Please select a server first.');
    return;
  }

  try {
    setNotice('Saving settings...');

    await saveGuildSettings(selectedGuild.id, selectedGuild.name, {
      room: {
        enabled,
        creationChannel,
        roomName,
        maxUsers,
        canRename,
        canLock,
        canHide,
        ownerControls,
      },
    });

    setNotice('Room settings saved successfully!');
  } catch (error) {
    setNotice(
      error instanceof Error ? error.message : 'Unable to save room settings.'
    );
  }
};

  return <div className="settings-page"><SettingsHeader eyebrow="VOICE SPACES" title="Create your room" description="Turn one voice channel into a flexible launchpad for temporary rooms and spontaneous hangs." /><div className="room-layout"><div className="settings-main-column"><section className="dashboard-card settings-card room-builder-card"><div className="settings-card-heading"><div><p className="eyebrow">TEMPORARY VOICE ROOMS</p><h3>Give every group a place.</h3></div><span className={`settings-status ${enabled ? 'settings-status-on' : ''}`}>{enabled ? 'ENABLED' : 'DISABLED'}</span></div><SettingsToggle label="Enable temporary voice rooms" description="Create a private room whenever a member joins the launch channel." checked={enabled} onChange={setEnabled} icon={Headphones} /><div className="settings-divider" /><SettingField label="Room creation channel"><div className="select-wrap"><Headphones size={16} /><select value={creationChannel} onChange={(event: ChangeEvent<HTMLSelectElement>) => setCreationChannel(event.target.value)}><option>Create a room</option><option>Voice Lobby</option><option>Hangout Lobby</option></select><ChevronDown size={15} /></div></SettingField><div className="settings-form-grid"><SettingField label="Default room name"><input value={roomName} onChange={(event: ChangeEvent<HTMLInputElement>) => setRoomName(event.target.value)} /></SettingField><SettingField label="Maximum users"><div className="select-wrap"><Users size={16} /><select value={maxUsers} onChange={(event: ChangeEvent<HTMLSelectElement>) => setMaxUsers(event.target.value)}><option value="4">4 users</option><option value="8">8 users</option><option value="12">12 users</option><option value="24">24 users</option></select><ChevronDown size={15} /></div></SettingField></div></section><section className="dashboard-card settings-card room-controls-card"><div className="settings-card-heading"><div><p className="eyebrow">ROOM OWNER CONTROLS</p><h3>Let hosts shape the room.</h3></div><Settings2 size={19} className="settings-heading-icon" /></div><div className="room-control-grid"><SettingsToggle label="Rename rooms" description="Let owners update the room name." checked={canRename} onChange={setCanRename} icon={Pencil} /><SettingsToggle label="Lock and unlock" description="Let owners control who can enter." checked={canLock} onChange={setCanLock} icon={ShieldCheck} /><SettingsToggle label="Hide and show" description="Let owners hide rooms from the list." checked={canHide} onChange={setCanHide} icon={Image} /><SettingsToggle label="Owner controls" description="Give the creator full room permissions." checked={ownerControls} onChange={setOwnerControls} icon={Users} /></div></section><SettingsActions notice={notice} onSave={handleSave} /></div><aside className="settings-preview-column"><div className="preview-label"><span>ROOM FLOW PREVIEW</span><span><span className="preview-live-dot room-live-dot" /> LIVE UI</span></div><section className="dashboard-card room-preview"><div className="room-preview-header"><div><p className="eyebrow">VOICE LOBBY</p><h3>Make space for the moment.</h3></div><span className="room-wave-mark"><i /><i /><i /><i /><i /></span></div><div className="room-channel-card"><div className="room-channel-icon"><Headphones size={18} /></div><div><strong>{creationChannel}</strong><span>Join to create a temporary room</span></div><ChevronRight size={16} /></div><div className="room-created-card"><div className="room-created-top"><span className="room-live-pill"><span /> ACTIVE ROOM</span><span>{maxUsers} max</span></div><div className="room-created-name"><span className="room-owner-avatar">A</span><div><strong>{roomName.replace('{user}', 'Alex')}</strong><span>Owned by Alex Â· {canLock ? 'Unlocked' : 'Open access'}</span></div><Headphones size={16} /></div><div className="room-people"><span /><span /><span /><b>+2</b><small>{canRename ? 'Owner controls enabled' : 'Owner controls limited'}</small></div></div><div className="room-preview-footer"><span><CheckCircle2 size={14} /> {canHide ? 'Hidden until joined' : 'Visible to the server'}</span><span>{canLock ? 'Lock ready' : 'Open access'}</span></div></section><div className="preview-variable-note"><Sparkles size={15} /><span>Room creation begins in {creationChannel}</span></div></aside></div></div>;
}

function AiAssistantPanel({
  selectedGuild,
}: {
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  const [enabled, setEnabled] = useState(true);
  const [tone, setTone] = useState('Helpful + concise');
  const [instruction, setInstruction] = useState('Be clear, kind, and useful. Keep the Night Shift moving.');
  const [notice, setNotice] = useState('');
  useEffect(() => {
  let cancelled = false;

  const loadSettings = async (): Promise<void> => {
    if (!selectedGuild) return;

    try {
      const data = await getGuildSettings(selectedGuild.id);
      if (cancelled) return;

      const settings = data?.settings?.ai;
      if (!settings) return;

      setEnabled(settings.enabled ?? true);
      setTone(settings.tone ?? 'Helpful + concise');
      setInstruction(
        settings.instruction ??
          'Be clear, kind, and useful. Keep the Night Shift moving.'
      );
    } catch (error) {
      if (!cancelled) {
        setNotice(
          error instanceof Error ? error.message : 'Unable to load AI settings.'
        );
      }
    }
  };

  void loadSettings();

  return () => {
    cancelled = true;
  };
}, [selectedGuild?.id]);
  return <div className="settings-page ai-system-page"><SettingsHeader eyebrow="INTELLIGENCE LAYER" title="AI assistant" description="A calm, context-aware co-pilot that helps your community find answers without losing its voice." /><div className="ai-panel-layout"><section className="dashboard-card ai-status-card"><div className="ai-particle-orbit"><span /><span /><span /><span /><div className="ai-core"><BrainCircuit size={37} /></div></div><div className="ai-status-copy"><span className="ai-live-pill"><span /> AI SYSTEM READY</span><h3>AYKO is thinking<br /><em>with your community.</em></h3><p>Context-aware responses are tuned for your serverâ€™s tone, channels, and pace.</p><div className="ai-metric-row"><div><strong>18.4k</strong><span>answers this week</span></div><div><strong>98.7%</strong><span>helpful rating</span></div><div><strong>70ms</strong><span>response time</span></div></div></div></section><section className="dashboard-card ai-config-card"><div className="dashboard-card-heading"><div><p className="eyebrow">AI PROFILE</p><h3>Set the right tone.</h3></div><Sparkles size={19} className="settings-heading-icon" /></div><SettingsToggle label="Enable AI assistant" description="Let AYKO respond to questions in selected channels." checked={enabled} onChange={setEnabled} icon={BrainCircuit} /><div className="settings-divider" /><SettingField label="Response style"><div className="select-wrap"><Sparkles size={16} /><select value={tone} onChange={(event: ChangeEvent<HTMLSelectElement>) => setTone(event.target.value)}><option>Helpful + concise</option><option>Warm + conversational</option><option>Focused + technical</option></select><ChevronDown size={15} /></div></SettingField><SettingField label="Assistant instruction"><textarea
  value={instruction}
  onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setInstruction(event.target.value)}
  rows={4}
/></SettingField><div className="ai-config-note"><CheckCircle2 size={15} /> Knowledge boundaries are ready for your future Discord connection.</div><SettingsActions
  notice={notice}
  onSave={async () => {
    if (!selectedGuild) {
      setNotice('Please select a server first.');
      return;
    }

    try {
      setNotice('Saving settings...');

      await saveGuildSettings(selectedGuild.id, selectedGuild.name, {
        ai: {
          enabled,
          tone,
          instruction,
        },
      });

      setNotice('AI settings saved successfully!');
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Unable to save AI settings.'
      );
    }
  }}
/></section></div></div>;
}

function MusicSystemPanel({
  selectedGuild,
}: {
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  const [playing, setPlaying] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [notice, setNotice] = useState('');
  const [defaultChannel, setDefaultChannel] = useState('Night Shift Lounge');

useEffect(() => {
  let cancelled = false;

  const loadSettings = async (): Promise<void> => {
    if (!selectedGuild) return;

    try {
      const data = await getGuildSettings(selectedGuild.id);
      if (cancelled) return;

      const settings = data?.settings?.music;
      if (!settings) return;

      setEnabled(settings.enabled ?? true);
      setDefaultChannel(settings.defaultChannel ?? 'Night Shift Lounge');
    } catch (error) {
      if (!cancelled) {
        setNotice(
          error instanceof Error ? error.message : 'Unable to load music settings.'
        );
      }
    }
  };

  void loadSettings();

  return () => {
    cancelled = true;
  };
}, [selectedGuild?.id]);
  return <div className="settings-page music-system-page"><SettingsHeader eyebrow="AUDIO EXPERIENCE" title="Music system" description="A rich, low-friction player for late-night sessions, shared queues, and every song in between." /><div className="music-panel-layout"><section className="dashboard-card music-stage"><div className="music-stage-top"><span className="ai-live-pill"><span /> PLAYING IN NIGHT SHIFT LOUNGE</span><span className="music-stage-time">03:42</span></div><div className="music-art-wrap"><img src={heroArtworkPath} alt="AYKO BOT music artwork" /><div className="music-art-overlay"><button className="play-button" type="button" onClick={() => setPlaying((value: boolean) => !value)} aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? <span className="pause-bars" /> : <Play size={21} fill="currentColor" />}</button></div></div><div className="music-track-heading"><div><p className="eyebrow">NOW PLAYING</p><h3>{playing ? 'After Dark' : 'Midnight City'}</h3><span>{playing ? 'Mr.Kitty' : 'M83'} Â· Night Shift Lounge</span></div><Music2 size={22} className="music-accent-icon" /></div><div className="waveform">{Array.from({ length: 30 }, (_, index: number) => <i key={index} style={{ height: `${18 + ((index * 19) % 42)}%` }} />)}</div><div className="music-progress"><span style={{ width: playing ? '68%' : '32%' }} /></div></section><section className="dashboard-card music-config-card"><div className="dashboard-card-heading"><div><p className="eyebrow">PLAYBACK CONTROL</p><h3>Keep the queue moving.</h3></div><ListMusic size={19} className="settings-heading-icon" /></div><SettingsToggle label="Enable music system" description="Let AYKO play audio in voice channels." checked={enabled} onChange={setEnabled} icon={Music2} /><div className="settings-divider" /><SettingField label="Default voice channel"><div className="select-wrap"><Headphones size={16} /><select
  value={defaultChannel}
  onChange={(event: ChangeEvent<HTMLSelectElement>) =>
    setDefaultChannel(event.target.value)
  }
><option>Night Shift Lounge</option><option>Music Room</option><option>General</option></select><ChevronDown size={15} /></div></SettingField><div className="queue-preview"><div><span>UP NEXT</span><strong>01</strong></div><p>Midnight City <small>M83</small></p><ChevronRight size={16} /></div><div className="queue-preview"><div><span>UP NEXT</span><strong>02</strong></div><p>Sunset Lover <small>Petit Biscuit</small></p><ChevronRight size={16} /></div><SettingsActions
  notice={notice}
  onSave={async () => {
    if (!selectedGuild) {
      setNotice('Please select a server first.');
      return;
    }

    try {
      setNotice('Saving settings...');

      await saveGuildSettings(selectedGuild.id, selectedGuild.name, {
        music: {
          enabled,
          defaultChannel,
        },
      });

      setNotice('Music settings saved successfully!');
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Unable to save music settings.'
      );
    }
  }}
/></section></div></div>;
}

function VoiceToolsPanel({
  selectedGuild,
}: {
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  const [followEnabled, setFollowEnabled] = useState(true);
  const [soundboardEnabled, setSoundboardEnabled] = useState(true);
  const [notice, setNotice] = useState('');
  useEffect(() => {
  let cancelled = false;

  const loadSettings = async (): Promise<void> => {
    if (!selectedGuild) return;

    try {
      const data = await getGuildSettings(selectedGuild.id);
      if (cancelled) return;

      const settings = data?.settings?.voice;
      if (!settings) return;

      setFollowEnabled(settings.followEnabled ?? true);
      setSoundboardEnabled(settings.soundboardEnabled ?? true);
    } catch (error) {
      if (!cancelled) {
        setNotice(
          error instanceof Error ? error.message : 'Unable to load voice settings.'
        );
      }
    }
  };

  void loadSettings();

  return () => {
    cancelled = true;
  };
}, [selectedGuild?.id]);
  return <div className="settings-page voice-system-page"><SettingsHeader eyebrow="REAL-TIME PRESENCE" title="Voice tools" description="Make voice channels feel alive with smooth follow behavior, soundboard moments, and clean control." /><div className="voice-panel-layout"><section className="dashboard-card voice-hero-card"><div className="voice-hero-visual"><div className="voice-ring voice-ring-one" /><div className="voice-ring voice-ring-two" /><div className="voice-mic-core"><Mic2 size={34} /></div><div className="voice-wave"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div><div className="voice-hero-copy"><span className="ai-live-pill"><span /> VOICE NETWORK STABLE</span><h3>Stay close to<br /><em>the conversation.</em></h3><p>AYKO follows the room without taking it over, with control that feels instant.</p><div className="voice-channel-status"><span className="room-owner-avatar">A</span><div><strong>Night Shift Lounge</strong><span>8 members Â· 2 active speakers</span></div><span className="voice-active-bars"><i /><i /><i /></span></div></div></section><section className="dashboard-card voice-config-card"><div className="dashboard-card-heading"><div><p className="eyebrow">VOICE CONTROLS</p><h3>Set the roomâ€™s energy.</h3></div><Volume2 size={19} className="settings-heading-icon" /></div><SettingsToggle label="Voice follow" description="Keep AYKO with the active speaker." checked={followEnabled} onChange={setFollowEnabled} icon={Mic2} /><SettingsToggle label="Soundboard" description="Give the crew instant reactions." checked={soundboardEnabled} onChange={setSoundboardEnabled} icon={Radio} /><div className="settings-divider" /><div className="soundboard-grid"><button type="button"><span>WOW</span><Volume2 size={14} /></button><button type="button"><span>APPLAUSE</span><Volume2 size={14} /></button><button type="button"><span>BRUH</span><Volume2 size={14} /></button><button type="button"><span>LAUGH</span><Volume2 size={14} /></button></div><SettingsActions
  notice={notice}
  onSave={async () => {
    if (!selectedGuild) {
      setNotice('Please select a server first.');
      return;
    }

    try {
      setNotice('Saving settings...');

      await saveGuildSettings(selectedGuild.id, selectedGuild.name, {
        voice: {
          followEnabled,
          soundboardEnabled,
        },
      });

      setNotice('Voice settings saved successfully!');
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Unable to save voice settings.'
      );
    }
  }}
/></section></div></div>;
}

function DashboardOverview({ activePanel, CurrentIcon, playing, setPlaying, selectedGuild }: {
  activePanel: string;
  CurrentIcon: Icon;
  playing: boolean;
  setPlaying: Dispatch<SetStateAction<boolean>>;
  selectedGuild: { id: string; name: string; icon: string | null } | null;
}) {
  return <><div className="dashboard-welcome"><div><p className="eyebrow">MONDAY, DECEMBER 08, 2025</p><h2>Good evening, Alex.</h2><p>Hereâ€™s what is happening across your server tonight.</p></div><button className="button button-primary"><span className="plus-icon">+</span> Invite AYKO <ArrowUpRight size={16} /></button></div><div className="dashboard-stat-grid"><div className="dashboard-stat-card"><div className="stat-label"><span>MEMBERS</span><Users size={17} /></div><strong>2,847</strong><span className="stat-change"><ArrowUpRight size={13} /> 12.4% this month</span><div className="sparkline sparkline-purple"><i /><i /><i /><i /><i /><i /><i /><i /></div></div><div className="dashboard-stat-card"><div className="stat-label"><span>COMMANDS THIS WEEK</span><Command size={17} /></div><strong>18,492</strong><span className="stat-change"><ArrowUpRight size={13} /> 8.7% this week</span><div className="sparkline sparkline-blue"><i /><i /><i /><i /><i /><i /><i /><i /></div></div><div className="dashboard-stat-card"><div className="stat-label"><span>UPTIME</span><Activity size={17} /></div><strong>99.99%</strong><span className="stat-change stat-neutral"><CheckCircle2 size={13} /> All systems nominal</span><div className="uptime-bar"><span /></div></div></div><div className="dashboard-two-col"><section className="dashboard-card activity-card"><div className="dashboard-card-heading"><div><p className="eyebrow">LIVE OVERVIEW</p><h3><CurrentIcon size={19} /> {activePanel} activity</h3></div><button className="small-select" type="button">Last 7 days <ChevronDown size={14} /></button></div><div className="chart-area"><div className="chart-y-labels"><span>4k</span><span>3k</span><span>2k</span><span>1k</span><span>0</span></div><div className="chart"><div className="chart-gridlines"><i /><i /><i /><i /><i /></div><svg viewBox="0 0 700 220" preserveAspectRatio="none" aria-label="Activity chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#a855f7" stopOpacity="0.35" /><stop offset="100%" stopColor="#a855f7" stopOpacity="0" /></linearGradient></defs><path d="M0 180 C35 162 50 168 78 145 S125 120 155 142 S206 100 235 118 S270 150 302 108 S355 82 382 100 S430 58 460 76 S505 45 530 68 S570 90 602 48 S650 65 700 26 L700 220 L0 220 Z" fill="url(#chartFill)" /><path d="M0 180 C35 162 50 168 78 145 S125 120 155 142 S206 100 235 118 S270 150 302 108 S355 82 382 100 S430 58 460 76 S505 45 530 68 S570 90 602 48 S650 65 700 26" fill="none" stroke="#c084fc" strokeWidth="3" /></svg><div className="chart-x-labels"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div></div></div></section><section className="dashboard-card now-playing-card"><div className="dashboard-card-heading"><div><p className="eyebrow">VOICE CHANNEL</p><h3><Volume2 size={19} /> Now playing</h3></div><span className="live-label"><i /> LIVE</span></div><div className="now-playing-art"><img src={heroArtworkPath} alt="AYKO BOT artwork" /><div className="now-playing-overlay"><button type="button" className="play-button" onClick={() => setPlaying((value: boolean) => !value)} aria-label={playing ? 'Pause track' : 'Play track'}>{playing ? <span className="pause-bars" /> : <Play size={20} fill="currentColor" />}</button></div></div><div className="track-meta"><div><strong>{playing ? 'Midnight City' : 'After Dark'}</strong><span>{playing ? 'M83' : 'Mr.Kitty'} Â· Night Shift Lounge</span></div><span className="track-time">{playing ? '01:24' : '03:42'}</span></div><div className="track-progress"><span style={{ width: playing ? '42%' : '68%' }} /></div><div className="track-controls"><Volume2 size={16} /><span /><span /><span /><span /><span /><span /><span /><span /></div></section></div><section className="dashboard-card quick-actions"><div className="dashboard-card-heading"><div><p className="eyebrow">QUICK ACTIONS</p><h3>Keep things moving.</h3></div><Zap size={20} className="quick-zap" /></div><div className="quick-action-grid"><button type="button"><Headphones size={18} /><span>Join voice channel</span><ChevronRight size={15} /></button><button type="button"><ShieldCheck size={18} /><span>Run moderation scan</span><ChevronRight size={15} /></button><button type="button"><Gauge size={18} /><span>Open performance</span><ChevronRight size={15} /></button><button type="button"><BarChart3 size={18} /><span>View server analytics</span><ChevronRight size={15} /></button></div></section></>;
}

function DashboardPage({
  guilds,
  selectedGuild,
  onSelectGuild,
}: {
  guilds: { id: string; name: string; icon: string | null }[];
  selectedGuild: { id: string; name: string; icon: string | null } | null;
  onSelectGuild: (guild: { id: string; name: string; icon: string | null } | null) => void;
}) {
  const [activePanel, setActivePanel] = useState('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const currentPanel = dashboardNav.find((item) => item.label === activePanel) ?? dashboardNav[0];
  const CurrentIcon = currentPanel.icon;
  const isWelcome = activePanel === 'Welcome';
  const isLogs = activePanel === 'Logs';
  const isTickets = activePanel === 'Tickets';
  const isRoom = activePanel === 'Create Your Room';

  return <div className="dashboard-shell"><aside className={`dashboard-sidebar ${mobileOpen ? 'dashboard-sidebar-open' : ''}`}><div className="sidebar-brand"><BrandMark compact /><span className="sidebar-version">CONTROL CENTER</span></div><div className="sidebar-section-label">MANAGE</div><nav className="dashboard-nav">{dashboardNav.map((item) => { const ItemIcon = item.icon; return <button type="button" className={activePanel === item.label ? 'dashboard-nav-active' : ''} key={item.label} onClick={() => { setActivePanel(item.label); setMobileOpen(false); }}><ItemIcon size={18} /><span>{item.label}</span>{activePanel === item.label && <ChevronRight size={15} />}</button>; })}</nav><div className="sidebar-section-label">SHORTCUTS</div><nav className="dashboard-nav dashboard-secondary"><a href="index.html"><Home size={18} /><span>Home</span></a><a href="index.html#commands"><Command size={18} /><span>Commands</span></a></nav><div className="sidebar-user"><div className="user-avatar">AK</div><div><strong>AYKO Admin</strong><span>Workspace owner</span></div><Settings2 size={16} /></div></aside><div className="dashboard-main"><header className="dashboard-header"><button className="dashboard-mobile-menu" type="button" onClick={() => setMobileOpen((value: boolean) => !value)} aria-label="Toggle dashboard menu"><Menu size={21} /></button><div><span className="dashboard-kicker">AYKO CONTROL CENTER</span><h1>{activePanel}</h1></div><div className="dashboard-header-actions"><button className="icon-button" type="button" aria-label="Notifications"><CircleDot size={18} /></button>
<div className="header-server">
 <span className="server-avatar">
  {selectedGuild?.icon ? (
    <img
      src={`https://cdn.discordapp.com/icons/${selectedGuild.id}/${selectedGuild.icon}.png?size=64`}
      alt={selectedGuild.name}
    />
  ) : (
    selectedGuild?.name.charAt(0).toUpperCase() ?? 'S'
  )}
</span>

  <select
    className="server-select"
    value={selectedGuild?.id ?? ''}
    onChange={(event) => {
      const guild = guilds.find(
        (item) => item.id === event.target.value
      );

      onSelectGuild(guild ?? null);
    }}
    aria-label="Select Discord server"
  >
    {guilds.length === 0 ? (
      <option value="">No servers available</option>
    ) : (
      guilds.map((guild) => (
        <option key={guild.id} value={guild.id}>
          {guild.name}
        </option>
      ))
    )}
  </select>

  <ChevronDown size={15} />
</div>
</div></header><main className="dashboard-content">{isWelcome ? <WelcomeSettings selectedGuild={selectedGuild} /> : isLogs ? <LogsSettings selectedGuild={selectedGuild} /> : isTickets ? <TicketsSettings selectedGuild={selectedGuild} /> : isRoom ? <RoomSettings selectedGuild={selectedGuild} /> : activePanel === 'AI Assistant' ? <AiAssistantPanel selectedGuild={selectedGuild} /> : activePanel === 'Music System' ? <MusicSystemPanel selectedGuild={selectedGuild} /> : activePanel === 'Voice Tools' ? <VoiceToolsPanel selectedGuild={selectedGuild} /> : <DashboardOverview
    activePanel={activePanel}
    CurrentIcon={CurrentIcon}
    playing={playing}
    setPlaying={setPlaying}
    selectedGuild={selectedGuild}
/>}</main></div></div>;
}


function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [guilds, setGuilds] = useState<
  { id: string; name: string; icon: string | null }[]
>([]);
const [selectedGuild, setSelectedGuild] = useState<{
  id: string;
  name: string;
  icon: string | null;
} | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('Session error:', error);
      }

    setSession(data.session);
      console.log(
  'Discord token available:',
  Boolean(data.session?.provider_token)
);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
    setSession(newSession);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

useEffect(() => {
  if (!session?.provider_token || guilds.length > 0) return;

  const loadGuilds = async () => {
    try {
      const response = await fetch('https://discord.com/api/users/@me/guilds', {
        headers: {
          Authorization: `Bearer ${session.provider_token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Discord API error: ${response.status}`);
      }

     const guilds = await response.json();

const adminGuilds = guilds.filter(
  (guild: { permissions: string }) =>
    (BigInt(guild.permissions) & 0x8n) === 0x8n
);

setGuilds(adminGuilds);
setSelectedGuild((current) => current ?? adminGuilds[0] ?? null);
      console.log('Admin servers:', adminGuilds.map(
        (guild: { name: string; id: string }) => ({
          name: guild.name,
          id: guild.id,
        })
      ));
    } catch (error) {
      console.error('Guild loading error:', error);
    }
  };

  loadGuilds();
}, [session]);

  const isDashboard = window.location.pathname.endsWith('dashboard.html') || window.location.pathname === '/dashboard' || window.location.pathname.endsWith('/dashboard');

  if (isDashboard && authLoading) {
    return <div className="app-shell">Checking your Discord session...</div>;
  }

  if (isDashboard && !session) {
    return (
      <div className="app-shell">
        <main className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
          <h1>Login required</h1>
          <p>Please sign in with Discord to access AYKO Dashboard.</p>
          <a className="button button-primary" href="/">
            Go to Login
            <ArrowUpRight size={17} />
          </a>
        </main>
      </div>
    );
  }

  return isDashboard ? (
  <DashboardPage
    guilds={guilds}
    selectedGuild={selectedGuild}
    onSelectGuild={setSelectedGuild}
  />
) : (
  <HomePage />
);
}

export default App;

