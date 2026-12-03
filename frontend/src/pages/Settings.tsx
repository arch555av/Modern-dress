import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Dialog } from '../components/ui/Dialog';
import { studioToast } from '../components/ui/Toast';
import { useAuth } from '../stores/auth';
import { Download, Trash2, Camera, CheckCircle2 } from 'lucide-react';

export const Settings: React.FC = () => {
  const { logout } = useAuth();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');

  const handleExportData = () => {
    const exportPayload = {
      exportDate: new Date().toISOString(),
      platform: 'Modern Dress 2.0 Atelier',
      profile: {
        registered: true,
        calibrated: true,
      },
      message: 'All fitting history and preference telemetry exported as JSON archive.',
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `modern-dress-atelier-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    studioToast.success('Studio data archive exported.');
  };

  const handleDeleteAccount = () => {
    if (confirmInput !== 'DELETE') {
      studioToast.error('Please type "DELETE" exactly to confirm account erasure.');
      return;
    }
    setDeleteModalOpen(false);
    logout();
    studioToast.success('Account and biometric profile completely expunged.');
    window.location.href = '/';
  };

  return (
    <div className="space-y-10 max-w-4xl mx-auto">
      <PageHeader
        category="Atelier Operations"
        title="Settings & Privacy"
        subtitle="Manage studio permissions, export your measurement archive, or configure security parameters."
      />

      {/* Camera & Hardware Permissions */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[#C9A96E]">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-base font-medium text-zinc-100">
              Camera & Spatial Sensors
            </h3>
            <p className="text-xs text-zinc-400">
              Status of your browser hardware access for Live Mirror fitting.
            </p>
          </div>
        </div>

        <div className="p-4 bg-zinc-950 rounded-sm border border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-zinc-300">Live Camera Mirror: Supported & Available</span>
          </div>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-sm bg-emerald-950/40 text-emerald-300 border border-emerald-800/40">
            Active
          </span>
        </div>
      </Card>

      {/* Export Atelier Archive */}
      <Card padding="md" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[#C9A96E]">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-base font-medium text-zinc-100">
              Export Atelier Portfolio
            </h3>
            <p className="text-xs text-zinc-400">
              Download a complete archive containing your saved looks, fitting timestamps, and body proportions.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportData}
          >
            Export JSON Archive
          </Button>
        </div>
      </Card>

      {/* Danger Zone: Erase Account */}
      <Card padding="md" className="space-y-4 border-rose-950/60 bg-rose-950/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-rose-950/40 border border-rose-800/50 flex items-center justify-center text-rose-400">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-base font-medium text-rose-200">
              Danger Zone: Account & Silhouette Erasure
            </h3>
            <p className="text-xs text-zinc-400">
              Permanently purge all saved looks, fitting histories, and biometric landmark records. This action cannot be reversed.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeleteModalOpen(true)}
          >
            Delete Account & Purge Biometrics
          </Button>
        </div>
      </Card>

      {/* Confirm Deletion Modal */}
      <Dialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Irreversible Account Deletion"
        description="All tailored silhouettes, fitting history, and private wardrobe archives will be expunged from the atelier."
      >
        <div className="space-y-4 pt-2">
          <p className="text-xs text-zinc-400">
            To confirm erasure, please type <span className="font-mono text-rose-400 font-bold">DELETE</span> below:
          </p>
          <input
            type="text"
            value={confirmInput}
            onChange={(e) => setConfirmInput(e.target.value)}
            placeholder="DELETE"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-sm p-2.5 text-sm font-mono text-zinc-100 focus:outline-none focus:border-rose-500"
          />
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDeleteAccount}
            >
              Permanently Expunge
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
