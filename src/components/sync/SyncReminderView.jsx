import React from 'react';
import { ReminderPanel } from './ReminderPanel';
import { QuickTransferPanel } from './QuickTransferPanel';
import { CloudSyncPanel } from './CloudSyncPanel';
import { JsonBackupPanel } from './JsonBackupPanel';

export function SyncReminderView({
  state,
  reminder,
  cloudSync,
  onUpdateReminderItem,
  onUpdateWebhookUrl,
  onPreviewImport,
  addToast,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left column: Mobile Push Reminders + JSON Backup */}
      <div className="lg:col-span-6 space-y-4">
        <ReminderPanel
          reminderSettings={state.reminderSettings}
          reminder={reminder}
          onUpdateReminderItem={onUpdateReminderItem}
          onUpdateWebhookUrl={onUpdateWebhookUrl}
          addToast={addToast}
        />
        <JsonBackupPanel state={state} onPreviewImport={onPreviewImport} addToast={addToast} />
      </div>

      {/* Right column: Quick Transfer (QR / Code) + Supabase Cloud Sync */}
      <div className="lg:col-span-6 space-y-4">
        <QuickTransferPanel
          state={state}
          onPreviewImport={onPreviewImport}
          addToast={addToast}
        />
        <CloudSyncPanel cloudSync={cloudSync} addToast={addToast} />
      </div>
    </div>
  );
}
