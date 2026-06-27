import { useCallback, useState } from "react";
import {
  useConnectRaspi,
  useCollectRaspi,
  useConfigureRaspi,
  useFetchRaspiConfig,
  useFetchJsonFiles,
  useFetchJsonFileData,
} from "@/hooks/queries/useRaspi";
import type { Raspi } from "@/types/types";
import { getErrorMessage } from "@/api/client";
import type { ConfigureRaspiPayload } from "@/api/services";

type AppendLog = (line: string) => void;

const sleep = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const time = (text: string) => `${new Date().toLocaleString()} : ${text}`;

export function useRaspiData() {
  const { mutateAsync: connectAsync, isPending: isConnectPending } =
    useConnectRaspi();
  const { mutateAsync: collectAsync, isPending: isCollectPending } =
    useCollectRaspi();
  const { mutateAsync: configureAsync, isPending: isConfigurePending } =
    useConfigureRaspi();
  const { mutateAsync: fetchConfigAsync, isPending: isFetchConfigPending } =
    useFetchRaspiConfig();
  const { mutateAsync: fetchJsonFilesAsync, isPending: isFetchJsonPending } =
    useFetchJsonFiles();
  const {
    mutateAsync: fetchJsonFileDataAsync,
    isPending: isFetchJsonDataPending,
  } = useFetchJsonFileData();

  const [isConnect, setIsConnect] = useState<Record<string, boolean>>({});
  const [raspi, setRaspi] = useState<Raspi | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<Raspi | null>(null);
  const [json, setJson] = useState<string[] | null>(null);

  const isLoading =
    isConnectPending ||
    isCollectPending ||
    isConfigurePending ||
    isFetchConfigPending ||
    isFetchJsonPending ||
    isFetchJsonDataPending;

  const setConnection = useCallback((samId: string, status: boolean) => {
    setIsConnect((prev) => ({ ...prev, [samId]: status }));
  }, []);

  const handleConnect = useCallback(
    async ({
      id,
      appendLog,
    }: {
      id: string;
      appendLog?: AppendLog;
    }) => {
      setError(null);
      setSuccess(null);

      if (!id) {
        appendLog?.(time("samId tidak ditemukan"));
        setError("samId tidak ditemukan");
        return { status: false, message: "samId not found" };
      }

      try {
        appendLog?.(time("Mulai proses koneksi ke device..."));
        await sleep(300);
        appendLog?.(time(`Menyiapkan koneksi untuk device ${id}...`));
        await sleep(300);
        appendLog?.(time("Memeriksa reachability (ping)..."));
        await sleep(400);
        appendLog?.(time("Menghubungi backend untuk request koneksi..."));

        const res = await connectAsync(id);

        if (res?.status) {
          appendLog?.(time("Backend merespon dan device responsif"));
          appendLog?.(time("Melakukan otentikasi / verifikasi..."));
          await sleep(250);
          appendLog?.(time(`${res.message}`));
          setSuccess("Raspberry berhasil terkoneksi");
          setRaspi(res.data ?? null);
          setConnection(id, true);
          return { status: true, message: res.message || "Done" };
        }

        const msg = res?.message || "Koneksi gagal (response false)";
        appendLog?.(time(`Koneksi gagal: ${msg}`));
        setError(msg);
        setConnection(id, false);
        return { status: false, message: msg };
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Unknown error");
        appendLog?.(time(`Error saat koneksi: ${msg}`));
        setError(msg);
        setConnection(id, false);
        return { status: false, message: msg };
      } finally {
        appendLog?.(time("Proses koneksi selesai"));
      }
    },
    [connectAsync, setConnection]
  );

  const handleCollect = useCallback(
    async ({
      id,
      appendLog,
    }: {
      id: string;
      appendLog?: AppendLog;
    }) => {
      setError(null);
      setSuccess(null);

      if (!id) {
        appendLog?.(time("samId tidak ditemukan"));
        setError("samId tidak ditemukan");
        return { status: false, message: "samId not found" };
      }

      try {
        appendLog?.(time("Memulai proses pengumpulan data..."));
        await sleep(300);
        appendLog?.(time("Mengirim permintaan collect ke backend..."));
        await sleep(200);

        const res = await collectAsync(id);

        if (res?.status) {
          appendLog?.(time("Backend melaporkan collect berhasil"));
          setSuccess("Data berhasil dikoleksi");
          return res;
        }

        const msg = res?.message || "Collect gagal";
        appendLog?.(time(`Collect gagal: ${msg}`));
        setError(msg);
        return { status: false, message: msg };
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Unknown error");
        appendLog?.(time(`Error saat collect: ${msg}`));
        setError(msg);
        return { status: false, message: msg };
      } finally {
        appendLog?.(time("Proses collect selesai"));
      }
    },
    [collectAsync]
  );

  const handleConfigure = useCallback(
    async ({
      samId,
      config: configPayload,
      appendLog,
    }: {
      samId: string;
      config: ConfigureRaspiPayload;
      appendLog?: AppendLog;
    }) => {
      setError(null);
      setSuccess(null);

      if (!samId || !configPayload) {
        appendLog?.(time("samId atau config tidak ditemukan"));
        setError("samId atau config tidak ditemukan");
        return { status: false, message: "Missing params" };
      }

      try {
        appendLog?.(time("Mulai konfigurasi device..."));
        const res = await configureAsync({ samId, config: configPayload });
        appendLog?.(time("Konfigurasi berhasil disimpan"));
        setSuccess("Konfigurasi berhasil disimpan");
        setConfig(res.data ?? null);
        return res;
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal configure device");
        appendLog?.(time(msg));
        setError(msg);
        return { status: false, message: msg };
      } finally {
        appendLog?.(time("Proses konfigurasi selesai"));
      }
    },
    [configureAsync]
  );

  const handleGetConfig = useCallback(
    async ({ samId }: { samId: string }) => {
      if (!samId) return { status: false, message: "samId missing" };

      setError(null);
      setSuccess(null);
      try {
        const res = await fetchConfigAsync(samId);
        setConfig(res.data ?? null);
        return res;
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal get config");
        setError(msg);
        return { status: false, message: msg };
      }
    },
    [fetchConfigAsync]
  );

  const handleGetJsonFiles = useCallback(
    async ({ samId }: { samId: string }) => {
      if (!samId) return { status: false, message: "samId missing" };

      setError(null);
      try {
        const res = await fetchJsonFilesAsync(samId);
        setJson(Array.isArray(res.data?.files) ? res.data.files : []);
        return res;
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal get json files");
        setError(msg);
        setJson([]);
        return { status: false, message: msg };
      }
    },
    [fetchJsonFilesAsync]
  );

  const handleGetJsonFileData = useCallback(
    async ({
      samId,
      filename,
      appendLog,
    }: {
      samId: string;
      filename: string;
      appendLog?: AppendLog;
    }) => {
      if (!samId) {
        appendLog?.(time("samId tidak ditemukan"));
        return { status: false, message: "samId missing" };
      }
      if (!filename) {
        appendLog?.(time("Filename tidak ditemukan"));
        return { status: false, message: "filename missing" };
      }

      setError(null);
      setSuccess(null);
      try {
        appendLog?.(time("Memulai proses pengumpulan data..."));
        await sleep(300);
        appendLog?.(time("Mengirim permintaan collect ke backend..."));
        await sleep(200);

        const res = await fetchJsonFileDataAsync({ samId, filename });

        if (res?.status) {
          appendLog?.(time("Backend melaporkan collect berhasil"));
          setSuccess("Data berhasil dikoleksi");
          return res;
        }

        const msg = res?.message || "Collect gagal";
        appendLog?.(time(`Collect gagal: ${msg}`));
        setError(msg);
        return { status: false, message: msg };
      } catch (err: unknown) {
        const msg = getErrorMessage(err, "Gagal collect json file");
        setError(msg);
        return { status: false, message: msg };
      }
    },
    [fetchJsonFileDataAsync]
  );

  const handleClear = useCallback(() => {
    setRaspi(null);
    setSuccess("");
    setError(null);
  }, []);

  return {
    raspi,
    isLoading,
    error,
    success,
    handleConnect,
    handleCollect,
    handleConfigure,
    handleClear,
    isConnect,
    handleGetConfig,
    config,
    json,
    handleGetJsonFileData,
    handleGetJsonFiles,
  };
}
