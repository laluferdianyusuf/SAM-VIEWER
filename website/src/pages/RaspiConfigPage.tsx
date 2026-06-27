import { useEffect, useState } from "react";
import {
  useDevices,
  useConnectRaspi,
  useCollectRaspi,
  useConfigureRaspi,
  useFetchRaspiConfig,
} from "@/hooks";
import { Loading } from "@/components/Loading";
import { PageHeader, FormSelect, FormInput, Btn, Panel } from "@/components/ui";
import { deviceApi } from "@/api/services/device.service";
import type { RaspiConfig } from "@/types/types";
import { notify } from "@/lib/notify";

export function RaspiConfigPage() {
  const { data: devices, isLoading } = useDevices();
  const connectRaspi = useConnectRaspi();
  const collectRaspi = useCollectRaspi();
  const configureRaspi = useConfigureRaspi();
  const fetchConfig = useFetchRaspiConfig();

  const [samId, setSamId] = useState("");
  const [config, setConfig] = useState<RaspiConfig | null>(null);
  const [speedLimit, setSpeedLimit] = useState("");
  const [recordDuration, setRecordDuration] = useState("");
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!samId && devices?.length) {
      setSamId(devices[0].samId ?? "");
    }
  }, [devices, samId]);

  if (isLoading) return <Loading />;

  const deviceOptions = (devices ?? [])
    .filter((d) => d.samId)
    .map((d) => ({ value: d.samId!, label: d.samId! }));

  const handleConnect = async () => {
    if (!samId) return;

    try {
      const response = await connectRaspi.mutateAsync(samId);
      const connected = response.data.status;
      setConnectionStatus(connected ? "Connected" : "Disconnected");
      notify.success(
        response.data.message ?? (connected ? "Connected" : "Connection failed")
      );
    } catch (err) {
      setConnectionStatus("Error");
      notify.error(err, "Connection failed");
    }
  };

  const handleGetConfig = async () => {
    if (!samId) return;

    try {
      const response = await fetchConfig.mutateAsync(samId);
      const data = response.data.data;
      setConfig(data ?? null);
      setSpeedLimit(String(data?.speed_limit ?? ""));
      setRecordDuration(String(data?.record ?? ""));
      notify.success(response.data.message ?? "Config loaded");
    } catch (err) {
      notify.error(err, "Failed to get config");
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!samId) return;

    try {
      const response = await configureRaspi.mutateAsync({
        samId,
        config: {
          speed_limit: Number(speedLimit),
          record: Number(recordDuration),
        },
      });
      setConfig(response.data.data ?? null);
      notify.success(response.data.message ?? "Configuration saved");
    } catch (err) {
      notify.error(err, "Failed to save config");
    }
  };

  const handleCollect = async () => {
    if (!samId) return;

    const toastId = notify.loading("Collecting data...");
    try {
      const response = await collectRaspi.mutateAsync(samId);
      notify.dismiss(toastId);
      notify.success(response.data.message ?? "Collect completed");
    } catch (err) {
      notify.dismiss(toastId);
      notify.error(err, "Collect failed");
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Raspi Config"
        description="Koneksi, konfigurasi, dan collect manual per device"
      />

      <div className="filter-bar">
        <FormSelect
          label="Device"
          value={samId}
          onChange={(e) => {
            setSamId(e.target.value);
            setConfig(null);
            setConnectionStatus(null);
          }}
          placeholder="Select SAM ID"
          options={deviceOptions}
        />

        <Btn
          type="button"
          variant="secondary"
          onClick={handleConnect}
          disabled={!samId}
          loading={connectRaspi.isPending}
        >
          Connect
        </Btn>
        <Btn
          type="button"
          variant="secondary"
          onClick={handleGetConfig}
          disabled={!samId}
          loading={fetchConfig.isPending}
        >
          Get Config
        </Btn>
        <Btn
          type="button"
          onClick={handleCollect}
          disabled={!samId}
          loading={collectRaspi.isPending}
        >
          Collect Now
        </Btn>

        {connectionStatus && (
          <span
            className={
              connectionStatus === "Connected"
                ? "badge-success"
                : "badge bg-red-50 text-red-700 ring-1 ring-red-200"
            }
          >
            {connectionStatus}
          </span>
        )}
      </div>

      {config && (
        <Panel title="Device Info">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <Info label="IP" value={config.ip} />
            <Info label="Gateway" value={config.gateway} />
            <Info label="Subnet" value={config.subnet} />
            <Info label="Timezone" value={config.timezone} />
          </div>
        </Panel>
      )}

      <form onSubmit={handleSaveConfig} className="filter-bar">
        <FormInput
          label="Speed Limit (km/h)"
          type="number"
          min={0}
          value={speedLimit}
          onChange={(e) => setSpeedLimit(e.target.value)}
          required
          wrapperClassName="w-44"
        />
        <FormInput
          label="Record Duration (sec)"
          type="number"
          min={0}
          value={recordDuration}
          onChange={(e) => setRecordDuration(e.target.value)}
          wrapperClassName="w-44"
        />
        <Btn type="submit" disabled={!samId} loading={configureRaspi.isPending}>
          Save Config
        </Btn>
      </form>

      {samId && (
        <SpeedCalibrationPanel samId={samId} />
      )}
    </div>
  );
}

function SpeedCalibrationPanel({ samId }: { samId: string }) {
  const [rawSpeed, setRawSpeed] = useState("");
  const [actualSpeed, setActualSpeed] = useState("");
  const [factor, setFactor] = useState(1);
  const [offset, setOffset] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void deviceApi.getCalibration(samId).then((res) => {
      const cal = res.data.data?.calibration;
      if (cal) {
        setFactor(Number(cal.factor ?? 1));
        setOffset(Number(cal.offset ?? 0));
      }
    });
  }, [samId]);

  const handlePreview = async () => {
    const raw = Number(rawSpeed);
    const actual = Number(actualSpeed);
    if (!raw || actual < 0) return;

    setLoading(true);
    try {
      const res = await deviceApi.previewCalibration({ rawSpeed: raw, actualSpeed: actual });
      const data = res.data.data;
      if (data) {
        setFactor(data.calibration.factor);
        setOffset(data.calibration.offset);
        setPreview(data.preview.calibratedSpeed);
      }
    } catch (err) {
      notify.error(err, "Preview gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const raw = Number(rawSpeed);
    const actual = Number(actualSpeed);
    if (!raw || actual < 0) return;

    setLoading(true);
    try {
      await deviceApi.saveCalibration(samId, { rawSpeed: raw, actualSpeed: actual });
      notify.success("Kalibrasi tersimpan");
    } catch (err) {
      notify.error(err, "Gagal menyimpan kalibrasi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Panel title="Kalibrasi Kecepatan">
      <p className="text-xs text-slate-500 mb-4">
        Koreksi selisih antara kecepatan alat dan kecepatan referensi (GPS/radar).
        Rumus: <code className="text-brand-700">speed = (raw × factor) + offset</code>
      </p>
      <div className="filter-bar !p-0 !border-0 !shadow-none !bg-transparent">
        <FormInput
          label="Kecepatan terbaca alat"
          type="number"
          value={rawSpeed}
          onChange={(e) => setRawSpeed(e.target.value)}
          placeholder="72"
        />
        <FormInput
          label="Kecepatan referensi"
          type="number"
          value={actualSpeed}
          onChange={(e) => setActualSpeed(e.target.value)}
          placeholder="80"
        />
        <div className="flex gap-2 items-end">
          <Btn type="button" variant="secondary" onClick={handlePreview} loading={loading}>
            Preview
          </Btn>
          <Btn type="button" onClick={handleSave} loading={loading}>
            Simpan
          </Btn>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-3 text-xs">
        <span className="badge-muted">Factor: {factor.toFixed(4)}</span>
        <span className="badge-muted">Offset: {offset.toFixed(2)}</span>
        {preview != null && (
          <span className="badge-success">Hasil: {preview} km/h</span>
        )}
      </div>
    </Panel>
  );
}

function Info({ label, value }: { label: string; value?: string | number }) {
  return (
    <div className="rounded-lg bg-surface-50 border border-surface-200 p-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="font-semibold text-surface-900">{value ?? "-"}</p>
    </div>
  );
}
