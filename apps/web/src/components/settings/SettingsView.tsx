import { SensoryProvider, useSensory } from '../../context/SensoryContext';
import { BackIcon } from '../hud/AppIcons';
import { SensorySwitchesList } from './SensorySwitchesList';

function SettingsContent() {
  const { syncStatus } = useSensory();

  return (
    <main className="min-h-screen bg-studio text-ink px-5 py-8 flex flex-col items-center">
      <div className="w-full max-w-3xl space-y-6">
        <nav className="flex flex-wrap items-center justify-between gap-3" aria-label="Navegação">
          <a
            href="/"
            className="btn-pill bg-cream text-ink border-soft-border no-underline"
          >
            <BackIcon />
            <span>Voltar</span>
          </a>
          <span className="text-sm font-semibold text-ink-muted">
            {syncStatus === 'synced'
              ? 'Salvo na nuvem'
              : syncStatus === 'offline-pending'
              ? 'Salvo localmente (aguardando rede)'
              : 'Salvo neste dispositivo'}
          </span>
        </nav>

        <header className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold m-0">Configurações</h1>
          <p className="text-ink-muted m-0 max-w-[58ch]">
            Ajuste o conforto visual e de leitura conforme a preferência da criança.
          </p>
        </header>

        <section className="card-tactile p-6">
          <SensorySwitchesList />
        </section>
      </div>
    </main>
  );
}

export function SettingsView() {
  return (
    <SensoryProvider>
      <SettingsContent />
    </SensoryProvider>
  );
}
