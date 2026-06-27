import ping from "ping";

class CameraRepositories {
  static async checkConnection({ ip }: { ip: string }): Promise<any> {
    try {
      const res = await ping.promise.probe(ip, { timeout: 3 });

      return {
        connected: res.alive,
        ip: ip,
        time: res.time,
      };
    } catch (error: any) {
      return { connected: false, ip, error: error.message };
    }
  }
}

export default CameraRepositories;
