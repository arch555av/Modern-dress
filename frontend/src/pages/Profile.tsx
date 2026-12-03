import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Toggle } from '../components/ui/Toggle';
import { studioToast } from '../components/ui/Toast';
import { useAuth } from '../stores/auth';
import { Save } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || 'Astrid Moreau');
  const [bio, setBio] = useState(user?.profile?.bio || 'Patron of minimalist architectural tailoring.');
  const [email] = useState(user?.email || 'patron@atelier.com');

  // Measurements
  const [heightCm, setHeightCm] = useState(
    user?.profile?.bodyProfile?.heightCm?.toString() || '175'
  );
  const [chestCm, setChestCm] = useState('94');
  const [waistCm, setWaistCm] = useState('78');
  const [hipsCm, setHipsCm] = useState('98');

  // Privacy and Notifications
  const [ephemeralBiometrics, setEphemeralBiometrics] = useState(true);
  const [renderAnalytics, setRenderAnalytics] = useState(false);
  const [fitAlerts, setFitAlerts] = useState(true);

  const handleSaveProfile = () => {
    if (user) {
      updateUser({
        ...user,
        name,
        profile: {
          id: user.profile?.id || 'prof-01',
          name,
          email,
          bio,
          createdAt: user.profile?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          bodyProfile: {
            heightCm: parseInt(heightCm, 10) || 175,
            chestCm: parseInt(chestCm, 10) || 94,
            waistCm: parseInt(waistCm, 10) || 78,
            hipsCm: parseInt(hipsCm, 10) || 98,
          },
        },
      });
    }
    studioToast.success('Atelier profile and anatomical profile updated.');
  };

  return (
    <div className="space-y-10 max-w-4xl mx-auto">
      <PageHeader
        category="Patron Identity"
        title="Profile & Silhouette Calibration"
        subtitle="Manage your personal credentials, calibrated anatomical measurements, and biometric privacy guardrails."
        actions={
          <Button
            variant="accent"
            size="md"
            leftIcon={<Save className="w-4 h-4" />}
            onClick={handleSaveProfile}
          >
            Save All Changes
          </Button>
        }
      />

      {/* Identity Card */}
      <Card padding="md" className="space-y-6">
        <div className="flex items-center gap-5">
          <Avatar name={name} size="lg" />
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-medium text-zinc-100">{name}</h2>
            <p className="text-xs text-zinc-400">{email}</p>
            <Badge variant="accent">Verified Studio Patron</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email Address"
            value={email}
            disabled
            hint="Contact atelier support to update registered email"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs uppercase tracking-wider font-medium text-zinc-300">
            Sartorial Bio / Style Direction
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="w-full bg-zinc-900/80 border border-zinc-800 rounded-sm p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#C9A96E]"
          />
        </div>
      </Card>

      {/* Anatomical Calibration (Optional) */}
      <Card padding="md" className="space-y-6">
        <div>
          <span className="editorial-subheading">Physics Calibration</span>
          <h3 className="font-serif text-lg font-medium text-zinc-100 mt-1">
            Anatomical Measurements (cm)
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Precise measurements allow our neural cloth solver to calculate drape friction and waistband compression.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Input
            label="Height (cm)"
            type="number"
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
          />
          <Input
            label="Chest (cm)"
            type="number"
            value={chestCm}
            onChange={(e) => setChestCm(e.target.value)}
          />
          <Input
            label="Waist (cm)"
            type="number"
            value={waistCm}
            onChange={(e) => setWaistCm(e.target.value)}
          />
          <Input
            label="Hips (cm)"
            type="number"
            value={hipsCm}
            onChange={(e) => setHipsCm(e.target.value)}
          />
        </div>
      </Card>

      {/* Privacy and Biometrics */}
      <Card padding="md" className="space-y-6">
        <div>
          <span className="editorial-subheading">Biometric Security</span>
          <h3 className="font-serif text-lg font-medium text-zinc-100 mt-1">
            Privacy & Processing Guardrails
          </h3>
        </div>

        <div className="space-y-4 divide-y divide-zinc-800/80">
          <div className="pt-2">
            <Toggle
              checked={ephemeralBiometrics}
              onChange={setEphemeralBiometrics}
              label="Ephemeral Silhouette Processing"
              description="Discard raw landmark point clouds immediately after drape rendering completes."
            />
          </div>

          <div className="pt-4">
            <Toggle
              checked={fitAlerts}
              onChange={setFitAlerts}
              label="Atelier Capsule Alerts"
              description="Receive notifications when new pieces aligning with your silhouette arrive."
            />
          </div>

          <div className="pt-4">
            <Toggle
              checked={renderAnalytics}
              onChange={setRenderAnalytics}
              label="Anonymous GPU Simulation Telemetry"
              description="Help calibrate fabric collision algorithms with non-identifiable benchmark logs."
            />
          </div>
        </div>
      </Card>
    </div>
  );
};
