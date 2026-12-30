import { useEffect, useState } from "react";
import { Save, Building2, Bell } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import {
  getAcademySettings,
  saveAcademySettings,
} from "./services/settings.service";
import {
  defaultAcademySettings,
  type AcademySettings,
} from "./types/settings.types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AcademySettings>(
    defaultAcademySettings,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const savedSettings = await getAcademySettings();
        setSettings(savedSettings);
        setHasLoaded(true);
      } catch (loadError) {
        console.error("Failed to load settings:", loadError);
        setError("Failed to load settings.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadSettings();
  }, []);

  function updateSetting<K extends keyof AcademySettings>(
    key: K,
    value: AcademySettings[K],
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSave() {
    try {
      setIsSaving(true);
      setError(null);
      await saveAcademySettings(settings);
      window.alert("Settings saved successfully.");
    } catch (saveError) {
      console.error("Failed to save settings:", saveError);
      setError("Failed to save settings.");
      window.alert("Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage academy information and application preferences."
      />

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <Card className="mt-6 p-6 text-sm text-slate-500">
          Loading settings...
        </Card>
      ) : !hasLoaded ? (
        <Card className="mt-6 p-6 text-sm text-red-700">
          Settings could not be loaded. Saving is disabled to protect the
          existing configuration.
        </Card>
      ) : (
      <div className="mt-6 space-y-6">
        {/* Academy Information */}
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2">
              <Building2 className="h-5 w-5 text-slate-700" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Academy Information
              </h2>
              <p className="text-sm text-slate-500">
                Basic information about your academy.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Academy Name
              </label>
              <input
                type="text"
                value={settings.academyName}
                onChange={(e) => updateSetting("academyName", e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                value={settings.phone}
                onChange={(e) => updateSetting("phone", e.target.value)}
                placeholder="Academy phone number"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => updateSetting("email", e.target.value)}
                placeholder="academy@example.com"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Address
              </label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => updateSetting("address", e.target.value)}
                placeholder="Academy address"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </Card>

        {/* General Settings */}
        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900">
            General Settings
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Configure default values used throughout the academy.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Currency
              </label>

              <select
                value={settings.currency}
                onChange={(e) => updateSetting("currency", e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Academic Year
              </label>

              <input
                type="text"
                value={settings.academicYear}
                onChange={(e) => updateSetting("academicYear", e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Default Monthly Fee
              </label>

              <input
                type="number"
                min="0"
                value={settings.defaultFee}
                onChange={(e) => updateSetting("defaultFee", e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </Card>

        {/* Notifications */}
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2">
              <Bell className="h-5 w-5 text-slate-700" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Notifications
              </h2>

              <p className="text-sm text-slate-500">
                Configure academy notification preferences.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-4">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Fee Payment Reminders
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Receive reminders for pending student fees.
                </p>
              </div>

              <input
                type="checkbox"
                checked={settings.feeReminders}
                onChange={(e) =>
                  updateSetting("feeReminders", e.target.checked)
                }
                className="h-4 w-4"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-4">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Attendance Reminders
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Receive reminders when attendance needs to be recorded.
                </p>
              </div>

              <input
                type="checkbox"
                checked={settings.attendanceReminders}
                onChange={(e) =>
                  updateSetting("attendanceReminders", e.target.checked)
                }
                className="h-4 w-4"
              />
            </label>
          </div>
        </Card>

        {/* Save */}
        <div className="flex justify-end">
          <Button
            onClick={() => void handleSave()}
            disabled={isSaving || !hasLoaded}
          >
            <Save className="h-4 w-4" />
            {isSaving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>
      )}
    </div>
  );
}