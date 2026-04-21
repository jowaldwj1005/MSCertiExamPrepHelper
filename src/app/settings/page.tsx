import { BYOKForm } from '@/components/settings/byok-form';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your Azure OpenAI connection for AI-powered exam preparation.
        </p>
      </div>
      <BYOKForm />
    </div>
  );
}
